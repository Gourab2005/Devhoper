import express from "express";
import { login, signup, verifyOtp, requestForgotPassword, verifyForgotPassword, adminLogin } from "./auth.controller.js";
import { ensureRedisConnected } from "../../config/redis.js";

const router = express.Router();

router.post("/signup", ensureRedisConnected, signup);
router.post("/verify-otp", ensureRedisConnected, verifyOtp);
router.post("/login", login);
router.post("/admin-login", adminLogin);
router.post("/forgot-password/request", ensureRedisConnected, requestForgotPassword);
router.post("/forgot-password/verify", ensureRedisConnected, verifyForgotPassword);

export default router;