import * as leaderboardService from "./leaderboard.service.js";

/**
 * Controller to handle GET /leaderboard requests.
 * Returns cached leaderboard data instantly.
 */
export const getLeaderboard = async (req, res) => {
  try {
    const leaderboardData = leaderboardService.getLeaderboard();
    res.status(200).json(leaderboardData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
