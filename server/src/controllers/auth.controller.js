const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/user.model");
const { sendPasswordResetEmail } = require("../services/email.service");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashRefreshToken,
  compareRefreshToken,
} = require("../utils/token");

const REFRESH_COOKIE = "refreshToken";

// The browser only sends this cookie to /api/auth/* routes.
function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProduction,
    path: "/api/auth",
  };
}

// Never send password or refreshToken hash back to the client
function toPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    city: user.city,
    createdAt: user.createdAt,
  };
}

// Creates both tokens, saves the refresh token hash and sets the cookie.
// Returns the access token so it can be sent in the JSON body.
async function issueTokens(res, user) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = await hashRefreshToken(refreshToken);
  await user.save();

  // Cookie expires at the same moment as the refresh token itself
  const { exp } = jwt.decode(refreshToken);
  res.cookie(REFRESH_COOKIE, refreshToken, { ...getCookieOptions(), expires: new Date(exp * 1000) });

  return accessToken;
}

function rejectRefresh(res, message) {
  res.clearCookie(REFRESH_COOKIE, getCookieOptions());
  return res.status(401).json({ message });
}

// POST /api/auth/register
async function register(req, res) {
  const { name, email, password, role = "customer", city } = req.body;

  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "name, email and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }
  if (!["customer", "owner"].includes(role)) {
    return res.status(400).json({ message: "role must be customer or owner" });
  }

  // No unique index yet, so we check for duplicates by hand
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ message: "Email is already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role,
    city,
  });

  const accessToken = await issueTokens(res, user);
  res.status(201).json({ message: "Registered successfully", user: toPublicUser(user), accessToken });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const accessToken = await issueTokens(res, user);
  res.json({ message: "Logged in successfully", user: toPublicUser(user), accessToken });
}

// POST /api/auth/refresh
// Gives a new access token AND a new refresh token (rotation).
async function refresh(req, res) {
  const token = req.cookies[REFRESH_COOKIE];
  if (!token) {
    return rejectRefresh(res, "Refresh token missing");
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    return rejectRefresh(res, "Invalid or expired refresh token");
  }

  const user = await User.findById(payload.id).select("+refreshToken");
  if (!user || !user.refreshToken) {
    return rejectRefresh(res, "Invalid refresh token");
  }

  // Only the latest refresh token is accepted. Old (already rotated) ones fail here.
  const isMatch = await compareRefreshToken(token, user.refreshToken);
  if (!isMatch) {
    // Reuse detection: revoke active session immediately if a rotated token is replayed
    user.refreshToken = null;
    await user.save();
    return rejectRefresh(res, "Invalid refresh token");
  }

  const accessToken = await issueTokens(res, user);
  res.json({ accessToken });
}

// POST /api/auth/logout
async function logout(req, res) {
  const token = req.cookies[REFRESH_COOKIE];

  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await User.findByIdAndUpdate(payload.id, { refreshToken: null });
    } catch {
      // Token is invalid or expired: nothing to revoke, just clear the cookie
    }
  }

  res.clearCookie(REFRESH_COOKIE, getCookieOptions());
  res.json({ message: "Logged out successfully" });
}

// GET /api/auth/me
async function getMe(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json({ user: toPublicUser(user) });
}

// POST /api/auth/forgot-password
// Always returns a generic 200 response to prevent user email enumeration.
async function forgotPassword(req, res) {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.json({
      message: "If an account with that email exists, a password reset link has been sent.",
    });
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const resetUrl = `${env.CLIENT_URL.replace(/\/$/, "")}/reset-password?token=${rawToken}`;

  try {
    const emailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    const payload = {
      message: "If an account with that email exists, a password reset link has been sent.",
    };
    if (!env.isProduction && emailResult.devResetUrl) {
      payload.devResetUrl = emailResult.devResetUrl;
    }
    return res.json(payload);
  } catch (mailErr) {
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();
    throw mailErr;
  }
}

// POST /api/auth/reset-password
async function resetPassword(req, res) {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash("sha256").update(token.trim()).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select("+resetPasswordToken +resetPasswordExpires");

  if (!user) {
    return res.status(400).json({ message: "Reset link is invalid or has expired" });
  }

  user.password = await bcrypt.hash(password, 10);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  // Revoke any active refresh session after a password reset
  user.refreshToken = null;
  await user.save();

  res.clearCookie(REFRESH_COOKIE, getCookieOptions());
  res.json({ message: "Password has been reset successfully. Please log in." });
}

// POST /api/auth/change-password  (authenticated user)
async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select("+password");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.json({ message: "Password updated successfully" });
}

// In-memory OTP store for mobile authentication (5-minute TTL)
const otpStore = new Map();
const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

// POST /api/auth/otp/send
async function sendOtp(req, res) {
  const { phone, mode = "login", name, email, referralCode, role, city } = req.body;
  const cleanPhone = String(phone || "").replace(/\D/g, "");

  if (!INDIAN_PHONE_REGEX.test(cleanPhone)) {
    return res.status(400).json({ message: "Enter a valid 10-digit Indian mobile number" });
  }

  const existingUser = await User.findOne({ phone: cleanPhone });

  if (mode === "login" && !existingUser) {
    return res.status(404).json({
      message: "No account found with this mobile number. Please sign up first.",
    });
  }

  if (mode === "register") {
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this mobile number already exists. Please log in.",
      });
    }
    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ message: "Full name must be at least 2 characters" });
    }
    if (email && String(email).trim()) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const emailOwner = await User.findOne({ email: normalizedEmail });
      if (emailOwner) {
        return res.status(409).json({ message: "An account with this email already exists" });
      }
    }
  }

  const code = String(crypto.randomInt(100000, 999999));
  otpStore.set(cleanPhone, {
    code,
    mode,
    expiresAt: Date.now() + 5 * 60 * 1000,
    payload: {
      name: name ? String(name).trim() : undefined,
      email: email && String(email).trim() ? String(email).trim().toLowerCase() : undefined,
      referralCode:
        referralCode && String(referralCode).trim()
          ? String(referralCode).trim().toUpperCase()
          : undefined,
      role: role === "owner" ? "owner" : "customer",
      city: city ? String(city).trim() : "Bhopal",
    },
  });

  if (!env.isProduction) {
    console.log(`[FoodHub OTP] +91 ${cleanPhone} -> ${code}`);
  }

  return res.json({
    message: `6-digit OTP sent to +91 ${cleanPhone}`,
    expiresInSeconds: 300,
    ...(env.isProduction ? {} : { devOtp: code }),
  });
}

// POST /api/auth/otp/verify
async function verifyOtp(req, res) {
  const { phone, otp } = req.body;
  const cleanPhone = String(phone || "").replace(/\D/g, "");
  const cleanOtp = String(otp || "").trim();

  const record = otpStore.get(cleanPhone);
  if (!record || record.expiresAt < Date.now()) {
    otpStore.delete(cleanPhone);
    return res.status(400).json({ message: "OTP has expired. Please request a new one." });
  }

  if (record.code !== cleanOtp) {
    return res.status(400).json({ message: "Invalid OTP. Please check and try again." });
  }

  otpStore.delete(cleanPhone);

  let user = await User.findOne({ phone: cleanPhone });

  if (record.mode === "register") {
    if (user) {
      return res.status(409).json({ message: "Account already exists. Please log in." });
    }
    user = await User.create({
      name: record.payload.name,
      phone: cleanPhone,
      ...(record.payload.email ? { email: record.payload.email } : {}),
      ...(record.payload.referralCode ? { referralCode: record.payload.referralCode } : {}),
      role: record.payload.role,
      city: record.payload.city,
    });
  } else if (!user) {
    return res.status(404).json({ message: "Account not found. Please sign up first." });
  }

  const accessToken = await issueTokens(res, user);
  return res.status(record.mode === "register" ? 201 : 200).json({
    accessToken,
    user: toPublicUser(user),
  });
}

module.exports = {
  register,
  login,
  sendOtp,
  verifyOtp,
  refresh,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};
