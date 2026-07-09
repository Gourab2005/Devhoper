import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();
export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp-relay.brevo.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", // false for 587 (STARTTLS)
  auth: {
    user: process.env.BREVO_USER,
    pass: process.env.BREVO_PASS,
  },
  connectionTimeout: 15000, // 15 seconds timeout to establish connection
  greetingTimeout: 15000,   // 15 seconds timeout to receive SMTP greeting
  socketTimeout: 60000,     // 60 seconds socket inactivity timeout
  logger: false,
  debug: false
});