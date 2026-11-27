import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
import { connectRedis } from "./config/redis.js";
import { initializeLeaderboard } from "./modules/leaderboard/leaderboard.service.js";
import { initDailyProblemScheduler } from "./modules/questions/question.service.js";
import { initContestScheduler } from "./modules/contest/contest.scheduler.js";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectRedis();  
    await initializeLeaderboard();
    initDailyProblemScheduler();
    await initContestScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Startup Error:", err);
    process.exit(1);
  }
};

startServer();