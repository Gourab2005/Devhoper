import { createClient } from "redis";

const client = createClient({
    username: 'default',
    password: '1OpctASBWbMsP4KUuFGF4LXqhkJxxNsg',
    socket: {
        host: 'redis-18893.crce281.ap-south-1-3.ec2.cloud.redislabs.com',
        port: 18893,
        reconnectStrategy: (retries) => {
            if (retries > 10) return new Error("Redis Max Retries reached");
            return Math.min(retries * 100, 3000);
        }
    },
    pingInterval: 5000 // Keep connection alive
});

client.on("error", (err) => {
  console.error("Redis Error:", err);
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



