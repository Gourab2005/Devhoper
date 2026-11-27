import {
  generateUpcomingContests,
  batchSyncToFirestore,
  updateContestStatuses,
} from "./contest.service.js";

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const ONE_MINUTE_MS = 60 * 1000;

let schedulerIntervals = [];

/**
 * Get milliseconds until next midnight IST.
 */
const getMsUntilMidnightIST = () => {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const dateStr = formatter.format(now);

  const todayMidnight = new Date(`${dateStr}T00:00:00.000+05:30`);
  const tomorrowMidnight = new Date(
    todayMidnight.getTime() + 24 * 60 * 60 * 1000
  );
  return Math.max(tomorrowMidnight.getTime() - now.getTime(), 0);
};

/**
 * Initialize all contest-related schedulers.
 * Called once on server startup.
 */
export const initContestScheduler = async () => {
  console.log("[Contest Scheduler] Initializing...");

  // Clear any previous intervals (for hot-reloads)
  schedulerIntervals.forEach((id) => clearInterval(id));
  schedulerIntervals = [];

  // 1. Generate contests immediately on startup
  try {
    await generateUpcomingContests();
  } catch (err) {
    console.error(
      "[Contest Scheduler] Initial contest generation failed:",
      err.message
    );
  }

  // 2. Schedule daily contest generation at midnight IST
  const scheduleDailyGeneration = () => {
    const msUntilMidnight = getMsUntilMidnightIST();
    console.log(
      `[Contest Scheduler] Next contest generation in ${Math.floor(
        msUntilMidnight / 1000 / 60
      )} minutes.`
    );

    setTimeout(async () => {
      try {
        await generateUpcomingContests();
      } catch (err) {
        console.error(
          "[Contest Scheduler] Daily generation failed:",
          err.message
        );
      }
      scheduleDailyGeneration(); // reschedule for next midnight
    }, msUntilMidnight);
  };
  scheduleDailyGeneration();

  // 3. Batch sync Redis → Firestore every 2 hours
  const syncInterval = setInterval(async () => {
    try {
      await batchSyncToFirestore();
    } catch (err) {
      console.error("[Contest Scheduler] Batch sync failed:", err.message);
    }
  }, TWO_HOURS_MS);
  schedulerIntervals.push(syncInterval);
  console.log(
    "[Contest Scheduler] Batch sync scheduled every 2 hours."
  );

  // 4. Status updater every minute (scheduled → active → completed)
  const statusInterval = setInterval(async () => {
    try {
      await updateContestStatuses();
    } catch (err) {
      // Don't spam logs — only log if it's not a minor error
      if (!err.message.includes("No matching")) {
        console.error(
          "[Contest Scheduler] Status update error:",
          err.message
        );
      }
    }
  }, ONE_MINUTE_MS);
  schedulerIntervals.push(statusInterval);
  console.log(
    "[Contest Scheduler] Contest status checker running every 1 minute."
  );

  console.log("[Contest Scheduler] All schedulers initialized ✅");
};
