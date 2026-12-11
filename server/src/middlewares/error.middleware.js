const multer = require("multer");
const env = require("../config/env");

// 404 for routes that do not exist
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler. Express 5 sends errors thrown or passed via next(err) here.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Multer file upload errors (file too large, unexpected field, etc.)
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image file size cannot exceed 5 MB"
        : err.code === "LIMIT_UNEXPECTED_FILE"
        ? "Unexpected file field. Upload image under field name 'image'"
        : err.message;
    return res.status(400).json({ message });
  }

  // Express request validation errors from validate() middleware
  if (err.status === 400 && Array.isArray(err.errors)) {
    return res.status(400).json({
      message: err.message || "Validation failed",
      errors: err.errors,
    });
  }

  // Bad ObjectId, e.g. /api/restaurants/abc
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }

  // Mongoose schema validation failed
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: "Validation failed", errors });
  }

  // Duplicate unique key (e.g. email or review per order)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ message: `Duplicate ${field} already exists` });
  }

  // Broken JSON in the request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }

  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
  }
  const message =
    status >= 500 && env.isProduction
      ? "Internal server error"
      : err.message || "Something went wrong";
  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
