import express from "express";
import { login, signup, verifyOtp } from "./auth.controller.js";
import { ensureRedisConnected } from "../../config/redis.js";

const router = express.Router();

router.post("/signup", ensureRedisConnected, signup);
router.post("/verify-otp", ensureRedisConnected, verifyOtp);
router.post("/login", login);

export default router;