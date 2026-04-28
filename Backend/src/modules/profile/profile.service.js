import { getProfile as getProfileRepo, updateProfile as updateProfileRepo } from "./profile.repository.js";
import { uploadToCloudinary } from "../../utils/upload.js";

export const getProfile = async (userId) => {
  return await getProfileRepo(userId);
};

export const updateProfile = async (userId, body, file) => {
  let imageUrl;

  if (file) {
    imageUrl = await uploadToCloudinary(file.buffer);
  }

  const data = {
    ...body,
    ...(imageUrl && { profilePic: imageUrl }),
    updatedAt: new Date(),
  };

  return await updateProfileRepo(userId, data);
};