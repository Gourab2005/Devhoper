import client from "../../config/redis.js";
import { sendOTPEmail } from "../../utils/mail.js";
import { createUser, getUserByEmail, getUserByUsername } from "./auth.repository.js";
import { generateOTP, hashPassword, comparePassword, signToken } from "./auth.utils.js";

export const signup = async ({ email, password, username }) => {
  if (!email || !password || !username) {
    throw new Error("Email, password and username required");
  }

  if (username !== username.toLowerCase()) {
    throw new Error("Username must be all lowercase with no capital letters");
  }

  if (/^\d/.test(username)) {
    throw new Error("Username must not start with a number");
  }

  const existingEmail = await getUserByEmail(email);
  if (existingEmail) throw new Error("Email already registered");

  const existingUsername = await getUserByUsername(username);
  if (existingUsername) throw new Error("Username already taken");

  const otp = generateOTP();
  const hashed = await hashPassword(password);

  // store temp data in Redis
  await client.set(
    `signup:${email}`,
    JSON.stringify({ email, password: hashed, username }),
    { EX: 300 }
  );

  await client.set(`otp:${email}`, otp, { EX: 300 });

  // TODO: send email (brevo/nodemailer)
  await sendOTPEmail(email, otp);

  return { message: "OTP sent" };
};

export const verifyOtp = async ({ email, otp }) => {
  const storedOtp = await client.get(`otp:${email}`);
  if (!storedOtp || storedOtp !== otp) {
    throw new Error("Invalid OTP");
  }

  const tempData = await client.get(`signup:${email}`);
  if (!tempData) throw new Error("Signup expired");

  const userData = JSON.parse(tempData);

  const user = await createUser(userData);

  await client.del(`otp:${email}`);
  await client.del(`signup:${email}`);

  const token = signToken({ id: user.id, email });

  return { user, token };
};

export const login = async ({ email, password }) => {
  const user = await getUserByEmail(email);
  if (!user) throw new Error("User not found");

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new Error("Invalid credentials");

  const token = signToken({ id: user.id, email });

  return { user, token };
};