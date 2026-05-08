import express from "express";
import { getProfile, updateProfile, getPublicProfile } from "./profile.controller.js";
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

router.get("/u/:username", getPublicProfile);

export default router;