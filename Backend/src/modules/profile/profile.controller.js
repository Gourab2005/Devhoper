import * as profileService from "./profile.service.js";
import { updateProfileSchema } from "./profile.validation.js";

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await profileService.getProfile(userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Validate request body
    const validatedData = updateProfileSchema.parse(req.body);

    const result = await profileService.updateProfile(
      userId,
      validatedData,
      req.file
    );

    res.status(200).json(result);
  } catch (err) {
    // Handle Zod validation errors specifically if needed, or just send the message
    const message = err.errors ? err.errors[0].message : err.message;
    res.status(400).json({ message: message });
  }
};

export const getPublicProfile = async (req, res) => {
  try {
    const { username } = req.params;
    const result = await profileService.getPublicProfileByUsername(username);

    if (!result) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};