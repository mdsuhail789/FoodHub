const nodemailer = require("nodemailer");
const env = require("../config/env");

let transporter = null;

function isSmtpConfigured() {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendPasswordResetEmail({ to, name, resetUrl }) {
  if (!isSmtpConfigured()) {
    if (env.isProduction) {
      const err = new Error("Email service is not configured");
      err.status = 503;
      throw err;
    }
    console.log(`[DEV EMAIL PREVIEW] Password reset link for ${to}: ${resetUrl}`);
    return { sent: false, devResetUrl: resetUrl };
  }

  const mailTransporter = getTransporter();
  await mailTransporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: "Reset your FoodHub password",
    text: `Hi ${name || "there"},\n\nWe received a request to reset your FoodHub password. Open the link below within 15 minutes:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1D1916;">
        <h2 style="color: #C84B16; margin-bottom: 8px;">FoodHub</h2>
        <p>Hi ${name || "there"},</p>
        <p>We received a request to reset your FoodHub account password. Click the button below within <strong>15 minutes</strong> to choose a new password:</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background-color: #C84B16; color: #ffffff; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 13px; color: #6B5F58;">If the button does not work, copy and paste this link:<br/>${resetUrl}</p>
        <p style="font-size: 12px; color: #8C7E75; margin-top: 24px;">If you didn't request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { sent: true };
}

module.exports = {
  sendPasswordResetEmail,
};
