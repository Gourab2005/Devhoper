import { transporter } from "../config/mail.js";
import dotenv from "dotenv";
dotenv.config();

const sendMailInternal = async (to, subject, htmlContent) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.EMAIL_FROM || "no-reply@devhoper.com";

  if (apiKey) {
    console.log(`Sending email to ${to} using Brevo HTTP API...`);
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "accept": "application/json",
          "content-type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify({
          sender: {
            name: "Devhoper",
            email: senderEmail,
          },
          to: [
            {
              email: to,
            },
          ],
          subject: subject,
          htmlContent: htmlContent,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Brevo HTTP API error (status ${response.status}): ${errText}`);
      }

      const result = await response.json();
      console.log(`Email sent successfully via Brevo HTTP API. Message ID:`, result.messageId);
      return result;
    } catch (apiError) {
      console.error("Failed to send email via Brevo HTTP API:", apiError);
      throw apiError;
    }
  } else {
    console.log(`Sending email to ${to} using SMTP transporter...`);
    const mailOptions = {
      from: `"Devhoper" <${senderEmail}>`,
      to: to,
      subject: subject,
      html: htmlContent,
    };
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log(`Email sent successfully via SMTP. Message ID:`, info.messageId);
      return info;
    } catch (smtpError) {
      console.error("Failed to send email via SMTP transporter:", smtpError);
      throw smtpError;
    }
  }
};


export const sendOTPEmail = async (to, otp) => {
  const senderEmail = process.env.EMAIL_FROM || "no-reply@devhoper.com";
  
  const mailOptions = {
    from: `"Devhoper" <${senderEmail}>`,
    to: to,
    subject: "Your OTP Code - Devhoper",
    html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Devhoper OTP Code</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #030303;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #f4f4f5;
    }
    .wrapper {
      width: 100%;
      background-color: #030303;
      padding: 40px 20px;
      box-sizing: border-box;
    }
    .container {
      max-width: 500px;
      margin: 0 auto;
      background: #09090b;
      border: 1px solid #27272a;
      border-radius: 20px;
      padding: 40px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }
    .logo-container {
      margin-bottom: 24px;
    }
    .logo {
      height: 64px;
      width: 64px;
      object-fit: contain;
    }
    .brand-name {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.05em;
      color: #ffffff;
      margin-top: 8px;
    }
    .divider {
      height: 1px;
      background: linear-gradient(90deg, transparent, #27272a, transparent);
      margin: 24px 0;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 12px 0;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #a1a1aa;
      margin: 0 0 24px 0;
    }
    .otp-box {
      background: linear-gradient(135deg, #18181b, #09090b);
      border: 1px solid #3f3f46;
      border-radius: 12px;
      padding: 20px 10px;
      margin: 24px 0;
    }
    .otp-code {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
      font-size: 36px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: 0.15em;
      text-indent: 0.15em;
      text-shadow: 0 0 12px rgba(255, 255, 255, 0.2);
    }
    .expiry {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #71717a;
    }
    .footer {
      margin-top: 32px;
      font-size: 12px;
      color: #52525b;
    }
    .footer a {
      color: #71717a;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="logo-container">
        <img class="logo" src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" alt="Devhoper Logo">
        <div class="brand-name">Devhoper</div>
      </div>
      <div class="divider"></div>
      <h1>Verify your email</h1>
      <p>Enter the following One-Time Password (OTP) in the Devhoper portal to complete your registration. This code is private and should not be shared with anyone.</p>
      
      <div class="otp-box">
        <div class="otp-code">${otp}</div>
      </div>
      
      <div class="expiry">Valid for 5 minutes • Single use only</div>
      <div class="divider"></div>
      <div class="footer">
        © 2026 <a href="https://devhoper.vercel.app">Devhoper</a>. All rights reserved.
      </div>
    </div>
  </div>
</body>
</html>`
  };

  try {
    await sendMailInternal(to, mailOptions.subject, mailOptions.html);
  } catch (error) {
    console.error("sendOTPEmail background error:", error);
  }
};

export const sendForgotPasswordOTPEmail = async (to, otp) => {
  const senderEmail = process.env.EMAIL_FROM || "no-reply@devhoper.com";

  const mailOptions = {
    from: `"Devhoper" <${senderEmail}>`,
    to: to,
    subject: "Reset Your Password - Devhoper",
    html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Devhoper Password</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #030303;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #f4f4f5;
    }
    .wrapper {
      width: 100%;
      background-color: #030303;
      padding: 40px 20px;
      box-sizing: border-box;
    }
    .container {
      max-width: 500px;
      margin: 0 auto;
      background: #09090b;
      border: 1px solid #27272a;
      border-radius: 20px;
      padding: 40px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }
    .logo-container {
      margin-bottom: 24px;
    }
    .logo {
      height: 64px;
      width: 64px;
      object-fit: contain;
    }
    .brand-name {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.05em;
      color: #ffffff;
      margin-top: 8px;
    }
    .divider {
      height: 1px;
      background: linear-gradient(90deg, transparent, #27272a, transparent);
      margin: 24px 0;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 12px 0;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #a1a1aa;
      margin: 0 0 24px 0;
    }
    .otp-box {
      background: linear-gradient(135deg, #18181b, #09090b);
      border: 1px solid #3f3f46;
      border-radius: 12px;
      padding: 20px 10px;
      margin: 24px 0;
    }
    .otp-code {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
      font-size: 36px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: 0.15em;
      text-indent: 0.15em;
      text-shadow: 0 0 12px rgba(255, 255, 255, 0.2);
    }
    .expiry {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #71717a;
    }
    .footer {
      margin-top: 32px;
      font-size: 12px;
      color: #52525b;
    }
    .footer a {
      color: #71717a;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="logo-container">
        <img class="logo" src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" alt="Devhoper Logo">
        <div class="brand-name">Devhoper</div>
      </div>
      <div class="divider"></div>
      <h1>Reset your password</h1>
      <p>Enter the following One-Time Password (OTP) in the Devhoper portal to complete your password reset. If you did not request this, please ignore this email.</p>
      
      <div class="otp-box">
        <div class="otp-code">${otp}</div>
      </div>
      
      <div class="expiry">Valid for 3 minutes • Single use only</div>
      <div class="divider"></div>
      <div class="footer">
        © 2026 <a href="https://devhoper.vercel.app">Devhoper</a>. All rights reserved.
      </div>
    </div>
  </div>
</body>
</html>`
  };

  try {
    await sendMailInternal(to, mailOptions.subject, mailOptions.html);
  } catch (error) {
    console.error("sendForgotPasswordOTPEmail background error:", error);
  }
};