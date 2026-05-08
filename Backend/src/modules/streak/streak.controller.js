import * as streakService from "./streak.service.js";

export const addSolved = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { questionId } = req.body;

    const result = await streakService.addSolvedQuestion(
      userId,
      questionId
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getMonthly = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.params;

    const data = await streakService.getMonthlyStreak(
      userId,
      year,
      month
    );

    res.json(data);
  } catch (err) {
    next(err);
  }
};