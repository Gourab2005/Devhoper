import express from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import profileRoutes from "../modules/profile/profile.routes.js";
import questionRoutes from "../modules/questions/question.routes.js";
import streakRoutes from "../modules/streak/streak.routes.js";
import aiRoutes from "../modules/ai/ai.routes.js";
import leaderboardRoutes from "../modules/leaderboard/leaderboard.routes.js";
import interviewRoutes from "../modules/interview/interview.routes.js";
import contestRoutes from "../modules/contest/contest.routes.js";

const router = express.Router();

router.use("/auth",authRoutes);
router.use("/profile",profileRoutes);
router.use("/questions",questionRoutes);
router.use("/streak", streakRoutes);
router.use("/ai", aiRoutes);
router.use("/leaderboard", leaderboardRoutes);
router.use("/interview", interviewRoutes);
router.use("/contest", contestRoutes);

export default router;