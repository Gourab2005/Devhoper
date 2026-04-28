import * as profileService from "./profile.service.js";
import { updateProfileSchema } from "./profile.validation.js";

export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id; // from JWT middleware

    const result = await profileService.getProfile(userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id; // from JWT middleware
    
    // Validate request body
    const validatedData = updateProfileSchema.parse(req.body);

    const result = await profileService.updateProfile(
      userId,
      validatedData,
      req.file
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
};