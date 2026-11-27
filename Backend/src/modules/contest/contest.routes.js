import express from "express";
import * as controller from "./contest.controller.js";
import authMiddleware from "../../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.get("/upcoming", controller.getUpcomingContests);
router.get("/past", controller.getPastContests);
router.get("/:contestId/leaderboard", controller.getLeaderboard);
router.get("/:contestId/result/:userId", controller.getUserResult);

// Authenticated routes
router.get("/history", authMiddleware, controller.getContestHistory);
router.get("/:contestId", authMiddleware, controller.getContestDetails);
router.post("/:contestId/submit", authMiddleware, controller.submitSolution);
router.get("/:contestId/my-result", authMiddleware, controller.getMyResult);

export default router;
