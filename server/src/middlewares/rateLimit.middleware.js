const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const WINDOW_MS = 15 * 60 * 1000;

function createLimiter({ max, message }) {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  });
}

// Strict limiter for login & register (brute-force protection)
const authLimiter = createLimiter({
  max: env.AUTH_RATE_LIMIT_MAX,
  message: "Too many authentication attempts. Please try again in 15 minutes.",
});

// Moderate limiter for token refresh & logout
const refreshLimiter = createLimiter({
  max: env.REFRESH_RATE_LIMIT_MAX,
  message: "Too many token refresh requests. Please slow down.",
});

// General API limiter across /api/*
const apiLimiter = createLimiter({
  max: env.API_RATE_LIMIT_MAX,
  message: "Too many requests from this IP. Please try again later.",
});

module.exports = { authLimiter, refreshLimiter, apiLimiter };
