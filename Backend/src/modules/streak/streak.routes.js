import express from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import {
  addSolved,
  getMonthly,
} from "./streak.controller.js";

const router = express.Router();

router.post("/add", authMiddleware, addSolved);
router.get("/:year/:month", authMiddleware, getMonthly);

export default router;