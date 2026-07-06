import { createOrUpdateDay, getMonthDoc } from "./streak.repository.js";
import { fetchQuestionByQuestionNo } from "../questions/question.repository.js";

export const addSolvedQuestion = async (userId, questionId) => {
  const now = new Date();

  // Format date using Indian timezone (Asia/Kolkata)
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(now);
  const partMap = parts.reduce((acc, part) => {
    acc[part.type] = part.value;
    return acc;
  }, {});

  const year = partMap.year;
  const month = partMap.month;
  const day = partMap.day;

  // Fetch question to get difficulty (using question_no)
  const question = await fetchQuestionByQuestionNo(questionId);
  const difficulty = question?.difficulty || "easy";

  await createOrUpdateDay(userId, year, month, day, questionId, difficulty);

  return { message: "Recorded successfully" };
};

export const getMonthlyStreak = async (userId, year, month) => {
  const data = await getMonthDoc(userId, year, month);
  if (!data) return { days: {}, totalSolved: 0 };

  return data;
};