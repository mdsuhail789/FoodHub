const express = require("express");
const {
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
} = require("../controllers/auth.controller");
const { authUser } = require("../middlewares/auth.middleware");
const { authLimiter, refreshLimiter } = require("../middlewares/rateLimit.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
} = require("../validations/auth.validation");

const router = express.Router();

router.post("/register", authLimiter, validate(registerValidation), register);
router.post("/login", authLimiter, validate(loginValidation), login);
router.post("/otp/send", authLimiter, sendOtp);
router.post("/otp/verify", authLimiter, verifyOtp);
router.post("/forgot-password", authLimiter, validate(forgotPasswordValidation), forgotPassword);
router.post("/reset-password", authLimiter, validate(resetPasswordValidation), resetPassword);
router.post("/change-password", authUser, validate(changePasswordValidation), changePassword);
router.post("/refresh", refreshLimiter, refresh);
router.post("/logout", refreshLimiter, logout);
router.get("/me", authUser, getMe);

module.exports = router;
