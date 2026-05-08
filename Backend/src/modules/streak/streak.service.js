import { createOrUpdateDay, getMonthDoc } from "./streak.repository.js";
import { fetchQuestionByQuestionNo } from "../questions/question.repository.js";

export const addSolvedQuestion = async (userId, questionId) => {
  const now = new Date();

  const year = now.getFullYear().toString();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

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