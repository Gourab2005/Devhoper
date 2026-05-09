import express from "express";
import { getLeaderboard } from "./leaderboard.controller.js";

const router = express.Router();

// Public route to get cached leaderboard data
router.get("/", getLeaderboard);

export default router;
