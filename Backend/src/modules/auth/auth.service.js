import client from "../../config/redis.js";
import { sendOTPEmail, sendForgotPasswordOTPEmail } from "../../utils/mail.js";
import { createUser, getUserByEmail, getUserByUsername, updateUserPassword } from "./auth.repository.js";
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

  // Send email asynchronously (non-blocking) so that signup is fast and does not hang on connection issues
  sendOTPEmail(email, otp);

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

export const requestForgotPassword = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error("User not found");
  }

  // Check if there is an active OTP request in cache
  const activeRequest = await client.get(`forgot-password:${email}`);
  if (activeRequest) {
    throw new Error("An OTP has already been sent. Please try again after 3 minutes.");
  }

  const otp = generateOTP();
  const hashed = await hashPassword(password);

  // Store password reset details in Redis for 3 minutes (180s)
  await client.set(
    `forgot-password:${email}`,
    JSON.stringify({ email, password: hashed, otp }),
    { EX: 180 }
  );

  // Send the custom Forgot Password OTP email asynchronously (non-blocking)
  sendForgotPasswordOTPEmail(email, otp);

  return { message: "OTP sent" };
};

export const verifyForgotPassword = async ({ email, otp }) => {
  if (!email || !otp) {
    throw new Error("Email and OTP are required");
  }

  const cachedData = await client.get(`forgot-password:${email}`);
  if (!cachedData) {
    throw new Error("OTP expired or not initiated. Please try again.");
  }

  const { otp: storedOtp, password: hashedNewPassword } = JSON.parse(cachedData);

  if (storedOtp !== otp) {
    throw new Error("Invalid OTP");
  }

  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error("User not found");
  }

  // Update password in db
  await updateUserPassword(user.id, hashedNewPassword);

  // Clear cache
  await client.del(`forgot-password:${email}`);

  return { message: "Password reset successful" };
};

export const adminLogin = async ({ username, password }) => {
  if (!username || !password) {
    throw new Error("Username and password are required");
  }

  const envAdminUsername = process.env.ADMIN_USERNAME;
  const envAdminPassword = process.env.ADMIN_PASSWORD;

  if (!envAdminUsername || !envAdminPassword) {
    throw new Error("Admin credentials are not configured on server");
  }

  if (username !== envAdminUsername || password !== envAdminPassword) {
    throw new Error("Invalid admin credentials");
  }

  const token = signToken({ role: "admin", username: envAdminUsername });

  return { message: "Admin login successful", token, admin: { username: envAdminUsername } };
};