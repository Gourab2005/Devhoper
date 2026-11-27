import * as contestService from "./contest.service.js";

/**
 * GET /contest/upcoming
 * Public: list upcoming and active contests.
 */
export const getUpcomingContests = async (req, res) => {
  try {
    const contests = await contestService.getUpcomingContests();
    res.json(contests);
  } catch (err) {
    console.error("[Contest Controller] getUpcomingContests error:", err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /contest/past
 * Public: list completed (past) contests.
 */
export const getPastContests = async (req, res) => {
  try {
    const contests = await contestService.getCompletedContests();
    res.json(contests);
  } catch (err) {
    console.error("[Contest Controller] getPastContests error:", err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /contest/history
 * Auth: get the authenticated user's contest history from profile.
 */
export const getContestHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const history = await contestService.getUserContestHistory(userId);
    res.json(history);
  } catch (err) {
    console.error("[Contest Controller] getContestHistory error:", err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /contest/:contestId
 * Auth: get contest details with questions (only during active window).
 */
export const getContestDetails = async (req, res) => {
  try {
    const { contestId } = req.params;
    const userId = req.user?.id;

    const contest = await contestService.getContestDetails(contestId, userId);
    res.json(contest);
  } catch (err) {
    console.error("[Contest Controller] getContestDetails error:", err);
    res.status(err.message.includes("not found") ? 404 : 500).json({
      error: err.message,
    });
  }
};

/**
 * POST /contest/:contestId/submit
 * Auth: submit a solution for a contest question.
 */
export const submitSolution = async (req, res) => {
  try {
    const { contestId } = req.params;
    const userId = req.user?.id;
    const { question_no, solution } = req.body;

    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    if (!question_no || !solution) {
      return res
        .status(400)
        .json({ error: "question_no and solution are required" });
    }

    const result = await contestService.submitContestSolution(
      contestId,
      userId,
      question_no,
      solution
    );
    res.json(result);
  } catch (err) {
    console.error("[Contest Controller] submitSolution error:", err);

    if (
      err.message.includes("already submitted") ||
      err.message.includes("not started") ||
      err.message.includes("already ended") ||
      err.message.includes("not part of")
    ) {
      return res.status(400).json({ error: err.message });
    }

    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /contest/:contestId/leaderboard
 * Public: get contest leaderboard (live from Redis or stored from Firestore).
 */
export const getLeaderboard = async (req, res) => {
  try {
    const { contestId } = req.params;
    const limit = parseInt(req.query.limit) || 50;

    const result = await contestService.getContestLeaderboard(
      contestId,
      limit
    );
    res.json(result);
  } catch (err) {
    console.error("[Contest Controller] getLeaderboard error:", err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /contest/:contestId/my-result
 * Auth: get the authenticated user's result for a specific contest.
 */
export const getMyResult = async (req, res) => {
  try {
    const { contestId } = req.params;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const result = await contestService.getUserContestResult(
      contestId,
      userId
    );
    if (!result)
      return res.status(404).json({ error: "No submission found" });
    res.json(result);
  } catch (err) {
    console.error("[Contest Controller] getMyResult error:", err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /contest/:contestId/result/:userId
 * Public: get a specific user's result for a contest.
 */
export const getUserResult = async (req, res) => {
  try {
    const { contestId, userId } = req.params;

    const result = await contestService.getUserContestResult(
      contestId,
      userId
    );
    if (!result)
      return res.status(404).json({ error: "No submission found" });
    res.json(result);
  } catch (err) {
    console.error("[Contest Controller] getUserResult error:", err);
    res.status(500).json({ error: err.message });
  }
};
