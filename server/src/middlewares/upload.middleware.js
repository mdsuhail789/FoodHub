const path = require("path");
const multer = require("multer");

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const ALLOWED_EXTENSIONS = new Set([".jpeg", ".jpg", ".png", ".webp"]);

function imageFileFilter(req, file, cb) {
  const mime = String(file.mimetype || "").toLowerCase();
  const ext = path.extname(file.originalname || "").toLowerCase();

  if (!ALLOWED_MIME_TYPES.has(mime) || !ALLOWED_EXTENSIONS.has(ext)) {
    const err = new Error("Only JPEG, JPG, PNG, and WEBP images are allowed");
    err.status = 400;
    return cb(err, false);
  }

  cb(null, true);
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: imageFileFilter,
});

const uploadMenuImage = upload.single("image");

module.exports = {
  uploadMenuImage,
  MAX_IMAGE_SIZE_BYTES,
  ALLOWED_MIME_TYPES,
};
