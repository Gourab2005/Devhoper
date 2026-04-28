import { createClient } from "redis";

const client = createClient({
    username: 'default',
    password: '1OpctASBWbMsP4KUuFGF4LXqhkJxxNsg',
    socket: {
        host: 'redis-18893.crce281.ap-south-1-3.ec2.cloud.redislabs.com',
        port: 18893
    }
});

client.on("error", (err) => {
  console.error("Redis Error:", err);
});

export const connectRedis = async () => {
  if (!client.isOpen) {
    await client.connect();
    console.log("✅ Redis connected");
  }
};

export default client;



