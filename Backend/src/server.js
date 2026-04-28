import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
import { connectRedis } from "./config/redis.js";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectRedis();  

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Startup Error:", err);
    process.exit(1);
  }
};

startServer();