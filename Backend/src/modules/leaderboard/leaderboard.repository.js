import { db } from "../../config/firebase.js";

const COLLECTION = "users";

/**
 * Fetches the top users from Firestore sorted by totalSolved descending.
 * @param {number} limit - Number of top users to retrieve.
 * @returns {Promise<Array>} List of top users with limited fields.
 */
export const fetchTopUsers = async (limit = 20) => {
  // Query Firestore: get users ordered by totalSolved in descending order
  const snap = await db.collection(COLLECTION)
    .orderBy("totalSolved", "desc")
    .limit(limit)
    .get();

  const users = [];
  snap.forEach((doc) => {
    const data = doc.data();
    users.push({
      name: data.name || "",
      username: data.username || "",
      totalSolved: data.totalSolved || 0,
      profilePic: data.profilePic || null,
    });
  });

  return users;
};
