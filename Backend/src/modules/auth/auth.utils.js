import dotenv from "dotenv";
dotenv.config();
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const hashPassword = async (password) =>
  await bcrypt.hash(password, 10);

export const comparePassword = async (password, hash) =>
  await bcrypt.compare(password, hash);

export const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });