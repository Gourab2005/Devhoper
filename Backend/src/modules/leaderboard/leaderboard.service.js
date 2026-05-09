import { fetchTopUsers } from "./leaderboard.repository.js";

// In-memory cache for the leaderboard
let cachedLeaderboard = [];
let lastFetchedAt = null;
let intervalId = null;

const REFRESH_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

/**
 * Updates the in-memory cache with the latest leaderboard data from the database.
 */
export const updateLeaderboardCache = async () => {
  try {
    console.log("[Leaderboard Service] Fetching top users to update in-memory cache...");
    const topUsers = await fetchTopUsers(20);
    cachedLeaderboard = topUsers;
    lastFetchedAt = new Date();
    console.log(`[Leaderboard Service] Cache updated successfully at ${lastFetchedAt.toISOString()}. Loaded ${topUsers.length} users.`);
  } catch (error) {
    console.error("[Leaderboard Service] Failed to update leaderboard cache:", error);
  }
};

/**
 * Retrieves the currently cached leaderboard.
 * @returns {Object} Cached users and timestamp metadata.
 */
export const getLeaderboard = () => {
  return {
    users: cachedLeaderboard,
    lastUpdated: lastFetchedAt,
    nextUpdate: lastFetchedAt ? new Date(lastFetchedAt.getTime() + REFRESH_INTERVAL) : null,
  };
};

/**
 * Initializes the leaderboard cache by doing an immediate initial fetch
 * and setting up a periodic update interval every 24 hours.
 */
export const initializeLeaderboard = async () => {
  console.log("[Leaderboard Service] Initializing leaderboard cache...");
  
  // 1. Run an immediate initial fetch on startup
  await updateLeaderboardCache();

  // 2. Schedule automatic updates every 24 hours
  if (intervalId) {
    clearInterval(intervalId);
  }

  intervalId = setInterval(async () => {
    await updateLeaderboardCache();
  }, REFRESH_INTERVAL);

  console.log("[Leaderboard Service] Periodic 24-hour update interval established.");
};
