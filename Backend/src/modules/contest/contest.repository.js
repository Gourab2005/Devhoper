import { db, admin } from "../../config/firebase.js";
import sql from "../../config/db.js";

const CONTESTS_COLLECTION = "contests";
const USERS_COLLECTION = "users";

// ─── Contest CRUD ───────────────────────────────────────────────────────────

/**
 * Create a new contest document in Firestore.
 */
export const createContest = async (contestData) => {
  const ref = db.collection(CONTESTS_COLLECTION).doc(contestData.contestId);
  await ref.set({
    ...contestData,
    createdAt: new Date(),
  });
  return contestData;
};

/**
 * Get a contest by its ID.
 */
export const getContestById = async (contestId) => {
  const doc = await db.collection(CONTESTS_COLLECTION).doc(contestId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

/**
 * Get upcoming and active contests (status != 'completed'), ordered by scheduledAt.
 * Sorted in memory to avoid requiring a Firebase composite index.
 */
export const getUpcomingContests = async (limit = 12) => {
  const snap = await db
    .collection(CONTESTS_COLLECTION)
    .where("status", "in", ["scheduled", "active"])
    .get();

  const contests = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  contests.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  return contests.slice(0, limit);
};

/**
 * Get completed contests, ordered by scheduledAt desc.
 * Sorted in memory to avoid requiring a Firebase composite index.
 */
export const getCompletedContests = async (limit = 20) => {
  const snap = await db
    .collection(CONTESTS_COLLECTION)
    .where("status", "==", "completed")
    .get();

  const contests = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  contests.sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());
  return contests.slice(0, limit);
};

/**
 * Update contest status (scheduled → active → completed).
 */
export const updateContestStatus = async (contestId, status) => {
  const ref = db.collection(CONTESTS_COLLECTION).doc(contestId);
  await ref.update({ status, updatedAt: new Date() });
};

/**
 * Update contest totalParticipants count.
 */
export const incrementParticipants = async (contestId) => {
  const ref = db.collection(CONTESTS_COLLECTION).doc(contestId);
  await ref.update({
    totalParticipants: admin.firestore.FieldValue.increment(1),
  });
};

// ─── Submissions (batch-synced from Redis) ──────────────────────────────────

/**
 * Save a user's submission to the contest subcollection.
 * Called during batch sync from Redis.
 */
export const saveSubmission = async (contestId, userId, submissionData) => {
  const ref = db
    .collection(CONTESTS_COLLECTION)
    .doc(contestId)
    .collection("submissions")
    .doc(userId);
  await ref.set(submissionData, { merge: true });
};

/**
 * Get a user's submission for a contest.
 */
export const getSubmission = async (contestId, userId) => {
  const doc = await db
    .collection(CONTESTS_COLLECTION)
    .doc(contestId)
    .collection("submissions")
    .doc(userId)
    .get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

/**
 * Get all submissions for a contest (for leaderboard finalization).
 * Sorted by totalScore DESC, then totalTime ASC (faster time wins ties).
 */
export const getAllSubmissions = async (contestId) => {
  const snap = await db
    .collection(CONTESTS_COLLECTION)
    .doc(contestId)
    .collection("submissions")
    .get();

  const submissions = snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  submissions.sort((a, b) => {
    const scoreDiff = (b.totalScore || 0) - (a.totalScore || 0);
    if (scoreDiff !== 0) return scoreDiff;
    const timeA = typeof a.totalTime === "number" ? a.totalTime : Number.MAX_SAFE_INTEGER;
    const timeB = typeof b.totalTime === "number" ? b.totalTime : Number.MAX_SAFE_INTEGER;
    return timeA - timeB;
  });

  return submissions.map((s, index) => ({
    ...s,
    rank: index + 1,
  }));
};

// ─── User Profile Contest History ───────────────────────────────────────────

/**
 * Append a contest result to the user's profile contestHistory array.
 * Minimal data: { contestId, series, rank, totalScore, date }
 */
export const addContestToUserProfile = async (userId, contestEntry) => {
  const ref = db.collection(USERS_COLLECTION).doc(userId);
  await ref.update({
    contestHistory: admin.firestore.FieldValue.arrayUnion(contestEntry),
  });
};

/**
 * Batch update user profiles with contest results.
 */
export const batchUpdateUserProfiles = async (entries) => {
  const batch = db.batch();
  for (const { userId, contestEntry } of entries) {
    const ref = db.collection(USERS_COLLECTION).doc(userId);
    batch.update(ref, {
      contestHistory: admin.firestore.FieldValue.arrayUnion(contestEntry),
    });
  }
  await batch.commit();
};

// ─── Question Fetching (PostgreSQL) ─────────────────────────────────────────

/**
 * Fetch random SQL questions by difficulty from PostgreSQL.
 * Used by the contest scheduler to pick questions.
 */
export const fetchRandomSQLQuestions = async (difficulty, count) => {
  const result = await sql`
    SELECT id, question_no, title, difficulty
    FROM questions
    WHERE 'sql' = ANY(topics) AND difficulty = ${difficulty}
    ORDER BY RANDOM()
    LIMIT ${count}
  `;
  return result;
};

/**
 * Fetch fallback SQL questions when a specific difficulty runs short.
 */
export const fetchFallbackSQLQuestions = async (excludeNos, count) => {
  if (count <= 0) return [];
  if (!excludeNos || excludeNos.length === 0) {
    return await sql`
      SELECT id, question_no, title, difficulty
      FROM questions
      WHERE 'sql' = ANY(topics)
      ORDER BY RANDOM()
      LIMIT ${count}
    `;
  }
  return await sql`
    SELECT id, question_no, title, difficulty
    FROM questions
    WHERE 'sql' = ANY(topics) AND NOT (question_no = ANY(${excludeNos}))
    ORDER BY RANDOM()
    LIMIT ${count}
  `;
};

/**
 * Fetch full question details (with answer) for contest judging.
 */
export const fetchQuestionForJudging = async (questionNo) => {
  const result = await sql`
    SELECT * FROM questions WHERE question_no = ${questionNo}
  `;
  return result[0] || null;
};

/**
 * Check if contests already exist for given dates.
 */
export const getContestsByDates = async (dates) => {
  // dates is an array of date strings like "2026-11-28"
  const snap = await db
    .collection(CONTESTS_COLLECTION)
    .where("date", "in", dates.slice(0, 10)) // Firestore 'in' supports max 10
    .get();

  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Get contests by series (for checking existing contests in a date range).
 * Sorted in memory to avoid requiring a Firebase composite index.
 */
export const getContestsBySeries = async (series) => {
  const snap = await db
    .collection(CONTESTS_COLLECTION)
    .where("series", "==", series)
    .get();

  const contests = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  contests.sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());
  return contests.slice(0, 10);
};
