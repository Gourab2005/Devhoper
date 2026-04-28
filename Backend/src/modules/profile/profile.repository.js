import { db } from "../../config/firebase.js";

const COLLECTION = "users";

export const getProfile = async (userId) => {
  const ref = db.collection(COLLECTION).doc(userId);
  const doc = await ref.get();
  
  if (!doc.exists) {
    throw new Error("Profile not found");
  }
  
  return { id: doc.id, ...doc.data() };
};

export const updateProfile = async (userId, data) => {
  const ref = db.collection(COLLECTION).doc(userId);
  await ref.update(data);

  const updated = await ref.get();
  return { id: updated.id, ...updated.data() };
};