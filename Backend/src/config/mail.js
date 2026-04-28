import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();
export const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  auth: {
    user: process.env.BREVO_USER,     // your Brevo email/login
    pass: process.env.BREVO_PASS,     // Brevo SMTP key
  },
});