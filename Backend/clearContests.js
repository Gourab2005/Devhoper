import "dotenv/config";
import { db } from "./src/config/firebase.js";
import client, { connectRedis } from "./src/config/redis.js";

async function clearAllContests() {
  console.log("🧹 Clearing all contest data from Firestore and Redis...");

  // 1. Connect Redis
  await connectRedis();

  // 2. Delete all Firestore contest documents & subcollections
  try {
    const contestsSnap = await db.collection("contests").get();
    console.log(`Found ${contestsSnap.size} contests in Firestore.`);

    for (const doc of contestsSnap.docs) {
      // Delete submissions subcollection
      const subsSnap = await doc.ref.collection("submissions").get();
      for (const subDoc of subsSnap.docs) {
        await subDoc.ref.delete();
      }
      // Delete contest doc
      await doc.ref.delete();
      console.log(`  Deleted contest: ${doc.id}`);
    }
    console.log("✅ Firestore contests cleared.");
  } catch (err) {
    console.error("❌ Error clearing Firestore contests:", err);
  }

  // 3. Clear contest keys in Redis
  try {
    const keys = await client.keys("contest:*");
    console.log(`Found ${keys.length} contest keys in Redis.`);
    if (keys.length > 0) {
      await client.del(keys);
      console.log(`  Deleted keys: ${keys.join(", ")}`);
    }
    console.log("✅ Redis contest keys cleared.");
  } catch (err) {
    console.error("❌ Error clearing Redis keys:", err);
  }

  // 4. Optionally reset contestHistory in user profiles
  try {
    const usersSnap = await db.collection("users").where("contestHistory", "!=", null).get();
    for (const userDoc of usersSnap.docs) {
      await userDoc.ref.update({ contestHistory: [] });
    }
    console.log("✅ Cleaned user profile contestHistory arrays.");
  } catch (err) {
    // If index isn't present, fallback without throwing
    console.log("Note on users: Skipped contestHistory wipe or already empty.");
  }

  console.log("\n🎉 All contest data wiped clean! You can now restart the backend server to regenerate fresh contests.");
  process.exit(0);
}

clearAllContests();
