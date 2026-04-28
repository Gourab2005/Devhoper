import express from "express";
import { getProfile, updateProfile } from "./profile.controller.js";
import { upload } from "../../utils/upload.js";
import authMiddleware from "../../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", authMiddleware, getProfile);

router.put(
  "/",
  authMiddleware,
  upload.single("profilePic"), 
  updateProfile
);

export default router;