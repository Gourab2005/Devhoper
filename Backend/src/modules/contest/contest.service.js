import * as repo from "./contest.repository.js";
import { getContestJudgePrompt } from "./contest.prompt.js";
import client from "../../config/redis.js";

// ─── Groq AI Integration ───────────────────────────────────────────────────

const getGroqKeys = () =>
  [process.env.GROQ_API_01, process.env.GROQ_API_02].filter(Boolean);
const getGroqModels = () => {
  const models = [process.env.GROQ_MODEL, "openai/gpt-oss-120b"].filter(
    Boolean
  );
  return [...new Set(models)];
};
let keyIndex = 0;

const getNextApiKey = () => {
  const keys = getGroqKeys();
  if (keys.length === 0)
    throw new Error("No Groq API keys found in environment variables");
  const key = keys[keyIndex];
  keyIndex = (keyIndex + 1) % keys.length;
  return key;
};

// ─── Constants ──────────────────────────────────────────────────────────────

const CONTEST_DURATION_MS = 2 * 60 * 60 * 1000; // 2 hours
const CONTEST_START_HOUR = 20; // 8 PM IST
const REDIS_TTL = 48 * 60 * 60; // 48 hours
// Encodes (totalScore DESC, totalTime ASC) into a single exact IEEE-754 integer for Redis ZSET
const ZSET_TIME_BUCKET = 100_000_000; // > 27 hours in ms

const encodeLeaderboardScore = (totalScore, totalTimeMs) => {
  const clampedTime = Math.min(Math.max(0, Math.round(totalTimeMs || 0)), ZSET_TIME_BUCKET - 1);
  return totalScore * ZSET_TIME_BUCKET + (ZSET_TIME_BUCKET - clampedTime);
};

const summarizeSubmissionHash = (subData) => {
  let totalScore = 0;
  let questionsSolved = 0;
  const scores = {};

  for (const [key, val] of Object.entries(subData || {})) {
    if (key === "username" || key === "totalTime") continue;
    try {
      const parsed = JSON.parse(val);
      scores[key] = parsed;
      const pts = parsed.compositeScore || 0;
      totalScore += pts;
      const solved = parsed.isCorrect !== undefined ? Boolean(parsed.isCorrect) : (parsed.aiScore || 0) > 0 && pts > 0;
      if (solved && pts > 0) {
        questionsSolved++;
      }
    } catch (e) {
      // skip non-JSON fields
    }
  }

  return {
    scores,
    totalScore: Math.round(totalScore),
    questionsSolved,
    totalTime: parseInt(subData?.totalTime || "0", 10) || 0,
  };
};

const SERIES_CONFIG = {
  L1: {
    name: "Beginner",
    day: 5, // Friday
    mix: { easy: 4, medium: 2, tough: 0 },
  },
  L2: {
    name: "Intermediate",
    day: 6, // Saturday
    mix: { easy: 2, medium: 3, tough: 1 },
  },
  L3: {
    name: "Advanced",
    day: 0, // Sunday
    mix: { easy: 1, medium: 2, tough: 3 },
  },
  L4: {
    name: "Expert",
    day: null, // rotates Fri→Sat→Sun
    mix: { easy: 0, medium: 0, tough: 6 },
  },
};

const DIFFICULTY_MULTIPLIER = { easy: 1.0, medium: 1.3, tough: 1.6 };

// ─── Helper Functions ───────────────────────────────────────────────────────

const getISTDate = (date = new Date()) => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date);
};

const getISTDayOfWeek = (date = new Date()) => {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
  });
  return formatter.format(date);
};

const getWeekNumber = (date) => {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
};

const getDayName = (dayNum) => {
  return ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][dayNum];
};

const generateContestId = (series, date) => {
  const d = new Date(date);
  const week = getWeekNumber(d);
  const year = d.getFullYear();
  const day = getDayName(d.getDay());
  return `${series}-${year}-W${String(week).padStart(2, "0")}-${day}`;
};

// ─── Contest Fetching ───────────────────────────────────────────────────────

/**
 * Get upcoming + active contests. Uses Redis cache when available.
 */
export const getUpcomingContests = async () => {
  try {
    const cached = await client.get("contest:upcoming");
    if (cached) return JSON.parse(cached);
  } catch (err) {
    console.error("[Contest] Redis cache read error:", err.message);
  }

  const contests = await repo.getUpcomingContests();

  // Enrich with time info
  const now = Date.now();
  const enriched = contests.map((c) => {
    const start = new Date(c.scheduledAt).getTime();
    const end = new Date(c.endsAt).getTime();
    let liveStatus = c.status;
    if (liveStatus === "scheduled" && now >= start && now < end)
      liveStatus = "active";
    if (liveStatus === "active" && now >= end) liveStatus = "completed";
    return { ...c, liveStatus };
  });

  try {
    await client.set("contest:upcoming", JSON.stringify(enriched), {
      EX: 300,
    }); // 5 min cache
  } catch (err) {
    console.error("[Contest] Redis cache write error:", err.message);
  }

  return enriched;
};

/**
 * Get completed (past) contests.
 */
export const getCompletedContests = async () => {
  return await repo.getCompletedContests();
};

/**
 * Get contest details with questions (only during active window or after completion).
 */
export const getContestDetails = async (contestId, userId) => {
  const contest = await repo.getContestById(contestId);
  if (!contest) throw new Error("Contest not found");

  const now = Date.now();
  const start = new Date(contest.scheduledAt).getTime();
  const end = new Date(contest.endsAt).getTime();

  // Update status if needed
  if (contest.status === "scheduled" && now >= start && now < end) {
    await repo.updateContestStatus(contestId, "active");
    contest.status = "active";
  }
  if (contest.status === "active" && now >= end) {
    await repo.updateContestStatus(contestId, "completed");
    contest.status = "completed";
  }

  // Only return questions if contest is active or completed
  if (contest.status === "scheduled") {
    return {
      ...contest,
      questions: [], // Don't reveal questions before start
      message: "Contest has not started yet",
    };
  }

  // Fetch question details from PostgreSQL (without answers)
  const questions = [];
  for (const qNo of contest.questionNos) {
    const q = await repo.fetchQuestionForJudging(qNo);
    if (q) {
      questions.push({
        question_no: q.question_no,
        title: q.title,
        question: q.question,
        difficulty: q.difficulty,
        topics: q.topics,
        tags: q.tags,
        // NOTE: answer is NOT included for participants
      });
    }
  }

  // Get user's existing submissions from Redis
  let userScores = {};
  if (userId) {
    try {
      userScores =
        (await client.hGetAll(`contest:${contestId}:sub:${userId}`)) || {};
    } catch (err) {
      console.error("[Contest] Redis read error:", err.message);
    }
  }

  return {
    ...contest,
    questions,
    userScores,
    timeRemaining:
      contest.status === "active" ? Math.max(0, end - now) : 0,
  };
};

// ─── Contest Submission ─────────────────────────────────────────────────────

/**
 * Submit a solution for a contest question.
 * Judges via AI and stores score in Redis.
 */
export const submitContestSolution = async (
  contestId,
  userId,
  questionNo,
  solution
) => {
  // 1. Validate contest is active
  const contest = await repo.getContestById(contestId);
  if (!contest) throw new Error("Contest not found");

  const now = Date.now();
  const start = new Date(contest.scheduledAt).getTime();
  const end = new Date(contest.endsAt).getTime();

  if (now < start) throw new Error("Contest has not started yet");
  if (now > end) throw new Error("Contest has already ended");

  // 2. Validate question belongs to contest
  if (!contest.questionNos.includes(questionNo)) {
    throw new Error("Question is not part of this contest");
  }

  // 3. Check if already passed this question (failed attempts may be reattempted)
  const subKey = `contest:${contestId}:sub:${userId}`;
  const existingData = (await client.hGetAll(subKey)) || {};
  const existingScoreStr = existingData[String(questionNo)];
  if (existingScoreStr) {
    try {
      const parsed = JSON.parse(existingScoreStr);
      const alreadyPassed =
        parsed.isCorrect !== undefined
          ? Boolean(parsed.isCorrect)
          : (parsed.aiScore || 0) > 0 && (parsed.compositeScore || 0) > 0;
      if (alreadyPassed) {
        throw new Error(
          "You have already submitted an accepted solution for this question"
        );
      }
    } catch (e) {
      if (e.message.includes("already submitted")) throw e;
    }
  }

  // 4. Fetch full question for judging
  const fullQuestion = await repo.fetchQuestionForJudging(questionNo);
  if (!fullQuestion) throw new Error("Question not found");

  const questionIndex =
    contest.questionNos.indexOf(questionNo) + 1;

  // 5. AI Judge
  const prompt = getContestJudgePrompt(
    fullQuestion.question,
    fullQuestion.answer,
    solution,
    questionIndex
  );

  const apiKey = getNextApiKey();
  const models = getGroqModels();
  let data;
  let lastErrorMessage = "Unknown Groq API error";

  for (const model of models) {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        }),
      }
    );

    if (response.ok) {
      data = await response.json();
      break;
    }

    const errorData = await response.json().catch(() => ({}));
    const message = errorData.error?.message || response.statusText;
    lastErrorMessage = message;

    if (!/does not exist|do not have access/i.test(message)) {
      throw new Error(`Groq API Error: ${message}`);
    }
  }

  if (!data) throw new Error(`Groq API Error: ${lastErrorMessage}`);

  const content = data.choices[0].message.content;
  let aiResult;
  try {
    aiResult = JSON.parse(content);
  } catch (err) {
    console.error("Failed to parse AI response:", content);
    throw new Error("AI returned an invalid response format");
  }

  // 6. Strict correctness check + composite score
  const rawScore = Number(aiResult.score) || 0;
  const isCorrect =
    aiResult.isCorrect === true && rawScore > 0;

  const aiScore = isCorrect ? Math.min(10, Math.max(1, rawScore)) : 0;
  const diffMultiplier =
    DIFFICULTY_MULTIPLIER[fullQuestion.difficulty] || 1.0;

  const elapsed = Math.max(0, now - start);

  let timeBonus = 0;
  let compositeScore = 0;

  // Only award question points & time bonus when the SQL solution is actually correct
  if (isCorrect) {
    const aiComponent = (aiScore / 10) * 80 * diffMultiplier;
    timeBonus = Math.max(
      0,
      Math.round(15 * (1 - elapsed / CONTEST_DURATION_MS))
    );
    compositeScore = Math.round(aiComponent + timeBonus);
  }

  // 7. Store in Redis and update finish time
  const existingSummary = summarizeSubmissionHash(existingData);
  const priorQuestionKeys = Object.keys(existingData).filter(
    (k) => k !== "username" && k !== "totalTime"
  );

  // Ranking time: track latest accepted submission time (or current submission if 0 pts so far)
  const effectiveTotalTime = isCorrect
    ? elapsed
    : existingSummary.totalScore > 0
      ? existingSummary.totalTime
      : elapsed;

  await client.hSet(subKey, {
    [String(questionNo)]: JSON.stringify({
      isCorrect,
      aiScore,
      compositeScore,
      timeBonus,
      betterments: aiResult.betterments || [],
      difficulty: fullQuestion.difficulty,
      submittedAt: new Date().toISOString(),
    }),
    username: existingData.username || "",
    totalTime: String(effectiveTotalTime),
  });
  await client.expire(subKey, REDIS_TTL);

  // 8. Update total score + time-encoded ranking in sorted set
  const allScores = await client.hGetAll(subKey);
  const { totalScore } = summarizeSubmissionHash(allScores);

  await client.zAdd(`contest:${contestId}:leaderboard`, {
    score: encodeLeaderboardScore(totalScore, effectiveTotalTime),
    value: userId,
  });
  await client.expire(`contest:${contestId}:leaderboard`, REDIS_TTL);

  // 9. Track participation (first submission = new participant; reattempts do not double-count)
  if (priorQuestionKeys.length === 0) {
    // First question submitted — register as participant
    await repo.incrementParticipants(contestId);
  }

  return {
    isCorrect,
    aiScore,
    compositeScore,
    timeBonus,
    betterments: aiResult.betterments || [],
    totalScore,
    difficulty: fullQuestion.difficulty,
  };
};

// ─── Leaderboard ────────────────────────────────────────────────────────────

/**
 * Get real-time leaderboard from Redis sorted set.
 */
export const getContestLeaderboard = async (contestId, limit = 50) => {
  const contest = await repo.getContestById(contestId);
  if (!contest) throw new Error("Contest not found");

  // Try Redis first (for active/recently ended contests)
  try {
    const entries = await client.zRangeWithScores(
      `contest:${contestId}:leaderboard`,
      0,
      limit - 1,
      { REV: true }
    );

    if (entries && entries.length > 0) {
      // Enrich with usernames from Firebase
      const { db } = await import("../../config/firebase.js");
      const leaderboard = [];

      for (let i = 0; i < entries.length; i++) {
        const { value: userId } = entries[i];
        // Get username from submission hash or user profile
        let username = "";
        let name = "";
        let profilePic = null;

        try {
          const userDoc = await db.collection("users").doc(userId).get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            username = userData.username || "";
            name = userData.name || "";
            profilePic = userData.profilePic || null;
          }
        } catch (e) {
          // skip
        }

        // Get per-question breakdown (true points, solved count, and time)
        const subData = await client.hGetAll(
          `contest:${contestId}:sub:${userId}`
        );
        const { totalScore, questionsSolved, totalTime } = summarizeSubmissionHash(subData);

        leaderboard.push({
          rank: i + 1,
          userId,
          username,
          name,
          profilePic,
          totalScore,
          questionsAnswered: questionsSolved,
          totalTime,
        });
      }

      // Ensure consistent ranking by points DESC, time ASC
      leaderboard.sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        return (a.totalTime || 0) - (b.totalTime || 0);
      });
      leaderboard.forEach((entry, idx) => {
        entry.rank = idx + 1;
      });

      return { leaderboard, source: "live" };
    }
  } catch (err) {
    console.error("[Contest] Redis leaderboard error:", err.message);
  }

  // Fallback: Firestore submissions
  const submissions = await repo.getAllSubmissions(contestId);
  return {
    leaderboard: submissions.map((s, i) => ({
      rank: i + 1,
      userId: s.id,
      username: s.username || "",
      name: s.name || "",
      profilePic: s.profilePic || null,
      totalScore: s.totalScore || 0,
      questionsAnswered: s.questionsAnswered || 0,
      totalTime: s.totalTime || 0,
    })),
    source: "stored",
  };
};

// ─── User Results ───────────────────────────────────────────────────────────

/**
 * Get a user's result for a specific contest.
 */
export const getUserContestResult = async (contestId, userId) => {
  // Try Redis first
  try {
    const subData = await client.hGetAll(
      `contest:${contestId}:sub:${userId}`
    );
    if (subData && Object.keys(subData).length > 0) {
      const { scores, totalScore, totalTime } = summarizeSubmissionHash(subData);

      // Get rank from sorted set
      const rank = await client.zRevRank(
        `contest:${contestId}:leaderboard`,
        userId
      );

      return {
        scores,
        totalScore,
        rank: rank !== null ? rank + 1 : null,
        totalTime,
      };
    }
  } catch (err) {
    console.error("[Contest] Redis result error:", err.message);
  }

  // Fallback: Firestore
  const submission = await repo.getSubmission(contestId, userId);
  if (!submission) return null;
  return submission;
};

/**
 * Get user's contest history from their profile.
 */
export const getUserContestHistory = async (userId) => {
  const { db } = await import("../../config/firebase.js");
  const userDoc = await db.collection("users").doc(userId).get();
  if (!userDoc.exists) return [];

  const data = userDoc.data();
  return (data.contestHistory || []).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
};

// ─── Contest Auto-Scheduling ────────────────────────────────────────────────

/**
 * Generate contests for the next 7 days.
 * Called on server startup and daily at midnight IST.
 */
export const generateUpcomingContests = async () => {
  console.log("[Contest Scheduler] Generating upcoming contests...");

  const now = new Date();
  const daysToCheck = 7;

  for (let i = 0; i < daysToCheck; i++) {
    const targetDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
    const dayOfWeek = targetDate.getDay(); // 0=Sun, 5=Fri, 6=Sat

    // Only create contests on Fri (5), Sat (6), Sun (0)
    if (dayOfWeek !== 5 && dayOfWeek !== 6 && dayOfWeek !== 0) continue;

    const dateStr = getISTDate(targetDate);
    const weekNum = getWeekNumber(targetDate);

    // Exactly ONE contest per day:
    // Friday: L1 (Beginner)
    // Saturday: L2 (Intermediate)
    // Sunday: Alternates weekly between L3 (Advanced) and L4 (Expert)
    let series;
    if (dayOfWeek === 5) {
      series = "L1";
    } else if (dayOfWeek === 6) {
      series = "L2";
    } else if (dayOfWeek === 0) {
      series = (weekNum % 2 === 0) ? "L4" : "L3";
    }

    const config = SERIES_CONFIG[series];
    const contestId = generateContestId(series, targetDate);

    // Check if already exists
    const existing = await repo.getContestById(contestId);
    if (existing) {
      continue; // already scheduled
    }

    // Pick questions
    const questionNos = [];
    try {
      for (const [difficulty, count] of Object.entries(config.mix)) {
        if (count === 0) continue;
        const questions = await repo.fetchRandomSQLQuestions(
          difficulty,
          count
        );
        questionNos.push(...questions.map((q) => q.question_no));
      }
    } catch (err) {
      console.error(
        `[Contest Scheduler] Failed to fetch questions for ${contestId}:`,
        err.message
      );
      continue;
    }

    if (questionNos.length < 6) {
      // Graceful fallback: fill remaining question slots with other available SQL questions
      try {
        const needed = 6 - questionNos.length;
        const fallback = await repo.fetchFallbackSQLQuestions(questionNos, needed);
        questionNos.push(...fallback.map((q) => q.question_no));
      } catch (fbErr) {
        console.error(`[Contest Scheduler] Fallback fetch error for ${contestId}:`, fbErr.message);
      }
    }

    if (questionNos.length < 6) {
      console.warn(
        `[Contest Scheduler] Not enough SQL questions in database for ${contestId}. Got ${questionNos.length}/6. Skipping.`
      );
      continue;
    }

    // Create contest
    const scheduledAt = new Date(
      `${dateStr}T${String(CONTEST_START_HOUR).padStart(2, "0")}:00:00+05:30`
    );
    const endsAt = new Date(scheduledAt.getTime() + CONTEST_DURATION_MS);

    const contestData = {
      contestId,
      series,
      title: `${series} Contest #${weekNum} — ${config.name}`,
      questionNos,
      scheduledAt: scheduledAt.toISOString(),
      endsAt: endsAt.toISOString(),
      date: dateStr,
      status: "scheduled",
      totalParticipants: 0,
      difficultyMix: config.mix,
      durationMinutes: CONTEST_DURATION_MS / 60000,
    };

    await repo.createContest(contestData);
    console.log(`[Contest Scheduler] Created contest: ${contestId}`);
  }

  // Invalidate upcoming cache
  try {
    await client.del("contest:upcoming");
  } catch (e) {
    // non-critical
  }

  console.log("[Contest Scheduler] Contest generation complete.");
};

// ─── Batch Sync: Redis → Firestore ──────────────────────────────────────────

/**
 * Sync all contest scores from Redis to Firestore.
 * Called every 2 hours.
 */
export const batchSyncToFirestore = async () => {
  console.log("[Contest Batch Sync] Starting sync...");

  // Get all active or recently completed contests
  const contests = await repo.getUpcomingContests(50);
  const now = Date.now();

  for (const contest of contests) {
    const contestId = contest.contestId || contest.id;
    const end = new Date(contest.endsAt).getTime();

    // Only sync contests that have started
    const start = new Date(contest.scheduledAt).getTime();
    if (now < start) continue;

    try {
      // Get leaderboard from Redis
      const entries = await client.zRangeWithScores(
        `contest:${contestId}:leaderboard`,
        0,
        -1,
        { REV: true }
      );

      if (!entries || entries.length === 0) continue;

      const syncedEntries = [];
      for (let i = 0; i < entries.length; i++) {
        const { value: userId } = entries[i];

        // Get per-question data from hash so totalScore & solved count are exact
        const subData = await client.hGetAll(
          `contest:${contestId}:sub:${userId}`
        );
        const { scores, totalScore, questionsSolved, totalTime } =
          summarizeSubmissionHash(subData);

        syncedEntries.push({
          userId,
          scores,
          totalScore,
          questionsAnswered: questionsSolved,
          totalTime,
        });
      }

      // Sort by points DESC, time ASC for authoritative rank assignment
      syncedEntries.sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        return (a.totalTime || 0) - (b.totalTime || 0);
      });

      const profileUpdates = [];

      for (let i = 0; i < syncedEntries.length; i++) {
        const { userId, scores, totalScore, questionsAnswered, totalTime } =
          syncedEntries[i];
        const rank = i + 1;

        // Get user info
        const { db: fireDb } = await import("../../config/firebase.js");
        let username = "";
        let name = "";
        let profilePic = null;
        try {
          const userDoc = await fireDb
            .collection("users")
            .doc(userId)
            .get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            username = userData.username || "";
            name = userData.name || "";
            profilePic = userData.profilePic || null;
          }
        } catch (e) {
          // skip
        }

        // Save submission to Firestore
        await repo.saveSubmission(contestId, userId, {
          userId,
          username,
          name,
          profilePic,
          scores,
          totalScore,
          questionsAnswered,
          rank,
          totalTime,
          syncedAt: new Date().toISOString(),
        });

        // Queue profile update
        profileUpdates.push({
          userId,
          contestEntry: {
            contestId,
            series: contest.series,
            rank,
            totalScore,
            date: contest.date || getISTDate(new Date(contest.scheduledAt)),
          },
        });
      }

      // Batch update user profiles (max 500 per batch in Firestore)
      for (let j = 0; j < profileUpdates.length; j += 400) {
        const chunk = profileUpdates.slice(j, j + 400);
        await repo.batchUpdateUserProfiles(chunk);
      }

      // If contest has ended, mark as completed
      if (now > end && contest.status !== "completed") {
        await repo.updateContestStatus(contestId, "completed");
      }

      console.log(
        `[Contest Batch Sync] Synced ${entries.length} entries for ${contestId}`
      );
    } catch (err) {
      console.error(
        `[Contest Batch Sync] Error syncing ${contestId}:`,
        err.message
      );
    }
  }

  console.log("[Contest Batch Sync] Sync complete.");
};

/**
 * Check and update contest statuses (scheduled → active → completed).
 */
export const updateContestStatuses = async () => {
  const contests = await repo.getUpcomingContests(50);
  const now = Date.now();

  for (const contest of contests) {
    const start = new Date(contest.scheduledAt).getTime();
    const end = new Date(contest.endsAt).getTime();
    const contestId = contest.contestId || contest.id;

    if (contest.status === "scheduled" && now >= start && now < end) {
      await repo.updateContestStatus(contestId, "active");
      console.log(`[Contest] ${contestId} is now ACTIVE`);
    } else if (contest.status === "active" && now >= end) {
      await repo.updateContestStatus(contestId, "completed");
      console.log(`[Contest] ${contestId} is now COMPLETED`);
      // Trigger final sync
      try {
        await batchSyncToFirestore();
      } catch (e) {
        console.error("[Contest] Final sync error:", e.message);
      }
    }
  }
};
