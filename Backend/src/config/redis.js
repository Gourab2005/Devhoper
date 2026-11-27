import "dotenv/config";
import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL;
const host = process.env.REDIS_HOST;
const port = parseInt(process.env.REDIS_PORT || "6379", 10);
const username = process.env.REDIS_USERNAME || "default";
const password = process.env.REDIS_PASSWORD;

const client = createClient(
  redisUrl
    ? { url: redisUrl }
    : {
        username,
        password,
        socket: {
          host,
          port,
          reconnectStrategy: (retries) => {
            if (retries > 3) {
              return new Error("Redis Max Retries reached");
            }
            return Math.min(retries * 500, 2000);
          },
        },
        pingInterval: 5000,
      }
);

client.on("error", (err) => {
  if (err.code === "ENOTFOUND") {
    console.error(
      `❌ Redis DNS Error: Could not resolve host "${host}". Please verify your REDIS_HOST in .env.`
    );
  } else {
    console.error("Redis Error:", err.message || err);
  }
});

export const connectRedis = async () => {
  try {
    if (!client.isOpen) {
      await client.connect();
      console.log("✅ Redis connected");
    }
  } catch (error) {
    console.error("❌ Redis connection failed:", error);
  }
};

// Middleware to ensure redis is connected
export const ensureRedisConnected = async (req, res, next) => {
  if (!client.isOpen) {
    await connectRedis();
  }
  next();
};

export default client;



