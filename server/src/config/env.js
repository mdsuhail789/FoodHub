// The ONLY place that reads process.env.
// Every other file does: const env = require("../config/env");
require("dotenv").config({ quiet: true });

// Reads a positive whole number, or returns the fallback
function readCount(name, fallback) {
  const value = parseInt(process.env[name], 10);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

const env = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",

  MONGO_URI: process.env.MONGO_URI,

  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
  ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY || "15m",
  REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY || "7d",

  // Rate limiting (requests per 15-minute window)
  AUTH_RATE_LIMIT_MAX: readCount("AUTH_RATE_LIMIT_MAX", 20),
  REFRESH_RATE_LIMIT_MAX: readCount("REFRESH_RATE_LIMIT_MAX", 60),
  API_RATE_LIMIT_MAX: readCount("API_RATE_LIMIT_MAX", 300),

  // ImageKit (used for menu item images)
  IMAGEKIT_PUBLIC_KEY: process.env.IMAGEKIT_PUBLIC_KEY || "",
  IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY || "",
  IMAGEKIT_URL_ENDPOINT: process.env.IMAGEKIT_URL_ENDPOINT || "",

  // Razorpay (payment gateway)
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || "",
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || "",
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || "",

  // Email / Password Reset
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: readCount("SMTP_PORT", 587),
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  SMTP_FROM: process.env.SMTP_FROM || "FoodHub <no-reply@foodhub.com>",

  // Only used by the seed script
  CUSTOMER_COUNT: readCount("CUSTOMER_COUNT", 900000),
  OWNER_COUNT: readCount("OWNER_COUNT", 100000),
  RESTAURANT_COUNT: readCount("RESTAURANT_COUNT", 1000000),
  ORDER_COUNT: readCount("ORDER_COUNT", 10000000),
  REVIEW_COUNT: readCount("REVIEW_COUNT", 2000000),
  SEED_END_DATE: process.env.SEED_END_DATE || "",
};

// Freeze so no file can change a setting by accident
module.exports = Object.freeze(env);
