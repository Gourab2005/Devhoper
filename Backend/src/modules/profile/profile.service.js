import { 
  getProfile as getProfileRepo, 
  updateProfile as updateProfileRepo,
  getProfileByUsername as getProfileByUsernameRepo
} from "./profile.repository.js";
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

export const getPublicProfileByUsername = async (username) => {
  const profile = await getProfileByUsernameRepo(username);
  if (!profile) return null;

  // Remove sensitive fields
  const { password, email, id, _id, ...publicProfile } = profile;
  console.log("api called");
  return publicProfile;
};