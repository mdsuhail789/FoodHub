const { addError, isValidEmail } = require("./common.validation");

function registerValidation(req) {
  const errors = [];
  const { name, email, password, role, city } = req.body || {};

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
    addError(errors, "body.name", "name must be between 2 and 80 characters");
  }
  if (!isValidEmail(email)) {
    addError(errors, "body.email", "Valid email address is required");
  } else {
    req.body.email = email.trim().toLowerCase();
  }
  if (typeof password !== "string" || password.length < 6 || password.length > 100) {
    addError(errors, "body.password", "Password must be between 6 and 100 characters");
  }
  if (role !== undefined && !["customer", "owner"].includes(role)) {
    addError(errors, "body.role", "role must be customer or owner");
  }
  if (city !== undefined && (typeof city !== "string" || city.trim().length < 1 || city.trim().length > 60)) {
    addError(errors, "body.city", "city must be a non-empty string up to 60 characters");
  }

  return errors;
}

function loginValidation(req) {
  const errors = [];
  const { email, password } = req.body || {};

  if (!isValidEmail(email)) {
    addError(errors, "body.email", "Valid email address is required");
  } else {
    req.body.email = email.trim().toLowerCase();
  }
  if (typeof password !== "string" || password.length < 1 || password.length > 100) {
    addError(errors, "body.password", "Password is required");
  }

  return errors;
}

function forgotPasswordValidation(req) {
  const errors = [];
  const { email } = req.body || {};

  if (!isValidEmail(email)) {
    addError(errors, "body.email", "Valid email address is required");
  } else {
    req.body.email = email.trim().toLowerCase();
  }

  return errors;
}

function resetPasswordValidation(req) {
  const errors = [];
  const { token, password } = req.body || {};

  if (typeof token !== "string" || token.trim().length < 16) {
    addError(errors, "body.token", "Valid reset token is required");
  }
  if (typeof password !== "string" || password.length < 6 || password.length > 100) {
    addError(errors, "body.password", "Password must be between 6 and 100 characters");
  }

  return errors;
}

function changePasswordValidation(req) {
  const errors = [];
  const { currentPassword, newPassword } = req.body || {};

  if (typeof currentPassword !== "string" || currentPassword.length < 1) {
    addError(errors, "body.currentPassword", "Current password is required");
  }
  if (typeof newPassword !== "string" || newPassword.length < 6 || newPassword.length > 100) {
    addError(errors, "body.newPassword", "New password must be between 6 and 100 characters");
  }
  if (currentPassword && newPassword && currentPassword === newPassword) {
    addError(errors, "body.newPassword", "New password must be different from current password");
  }

  return errors;
}

module.exports = {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
};
