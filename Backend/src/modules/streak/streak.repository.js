import { db, admin } from "../../config/firebase.js";

const COLLECTION = "streaks";

const getDocId = (userId, year, month) =>
  `${userId}_${year}_${month}`;

export const getMonthDoc = async (userId, year, month) => {
  const id = getDocId(userId, year, month);
  const ref = db.collection(COLLECTION).doc(id);
  const doc = await ref.get();

  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

export const createOrUpdateDay = async (
  userId,
  year,
  month,
  day,
  questionId,
  difficulty
) => {
  const streakId = getDocId(userId, year, month);
  const streakRef = db.collection(COLLECTION).doc(streakId);
  const userRef = db.collection("users").doc(userId);

  await db.runTransaction(async (transaction) => {
    const streakDoc = await transaction.get(streakRef);
    const userDoc = await transaction.get(userRef);

    if (!userDoc.exists) {
      throw new Error("User profile not found");
    }

    const userData = userDoc.data();
    const solvedQuestions = userData.solvedQuestions || [];
    const isNewGlobalSolve = !solvedQuestions.includes(questionId);

    // 1. Update User Profile (Global Stats)
    if (isNewGlobalSolve) {
      const difficultyField = `${difficulty}Solved`; // e.g., easySolved, mediumSolved, toughSolved

      transaction.update(userRef, {
        totalSolved: admin.firestore.FieldValue.increment(1),
        solvedQuestions: admin.firestore.FieldValue.arrayUnion(questionId),
        [difficultyField]: admin.firestore.FieldValue.increment(1),
        hoperCoin: admin.firestore.FieldValue.increment(200),
        updatedAt: new Date(),
      });
    }

    // 2. Update Monthly Streak
    if (!streakDoc.exists) {
      transaction.set(streakRef, {
        userId,
        year,
        month,
        totalSolved: 1,
        days: {
          [day]: {
            count: 1,
            questions: [questionId],
          },
        },
        createdAt: new Date(),
      });
    } else {
      const streakData = streakDoc.data();
      const dayData = streakData.days?.[day];
      const isNewDaySolve = !dayData?.questions?.includes(questionId);

      if (isNewDaySolve) {
        transaction.update(streakRef, {
          [`days.${day}.questions`]:
            admin.firestore.FieldValue.arrayUnion(questionId),
          [`days.${day}.count`]: admin.firestore.FieldValue.increment(1),
          totalSolved: admin.firestore.FieldValue.increment(1),
          updatedAt: new Date(),
        });
      }
    }
  });
};