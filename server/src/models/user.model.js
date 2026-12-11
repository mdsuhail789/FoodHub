const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    password: { type: String, select: false },
    referralCode: { type: String, trim: true, uppercase: true },
    role: { type: String, enum: ["customer", "owner"], default: "customer" },
    city: { type: String, trim: true, default: "Bhopal" },
    // bcrypt hash of the user's current refresh token (null when logged out)
    refreshToken: { type: String, default: null, select: false },
    // SHA-256 hash of password reset token + 15m expiry
    resetPasswordToken: { type: String, default: null, select: false },
    resetPasswordExpires: { type: Date, default: null, select: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ phone: 1 }, { unique: true, sparse: true });
userSchema.index({ resetPasswordToken: 1 }, { sparse: true });

module.exports = mongoose.model("User", userSchema);
