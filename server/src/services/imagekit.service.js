const path = require("path");
const { getImageKitClient } = require("../config/imagekit");

const MENU_IMAGE_FOLDER = "/foodhub/menu-items";

// Validates actual file header bytes so spoofed extensions/mimetypes are rejected
function hasValidImageMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;

  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  // WEBP: "RIFF" .... "WEBP"
  const isWebp =
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  return isJpeg || isPng || isWebp;
}

async function uploadMenuImage(file) {
  if (!hasValidImageMagicBytes(file.buffer)) {
    const err = new Error("Uploaded file is not a valid JPEG, PNG, or WEBP image");
    err.status = 400;
    throw err;
  }

  const imagekit = getImageKitClient();
  const ext = path.extname(file.originalname || ".jpg").toLowerCase() || ".jpg";
  const baseName = path
    .basename(file.originalname || "menu-item", ext)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40);

  const response = await imagekit.upload({
    file: file.buffer,
    fileName: `${baseName || "menu-item"}-${Date.now()}${ext}`,
    folder: MENU_IMAGE_FOLDER,
    useUniqueFileName: true,
  });

  return {
    url: response.url,
    fileId: response.fileId,
  };
}

async function deleteMenuImage(fileId) {
  if (!fileId) return { deleted: true };

  try {
    const imagekit = getImageKitClient();
    await imagekit.deleteFile(fileId);
    return { deleted: true };
  } catch (err) {
    // If the file is already missing on ImageKit, treat cleanup as done
    const message = String(err?.message || "");
    if (err?.status === 404 || /not found|does not exist/i.test(message)) {
      return { deleted: true };
    }
    console.error(`ImageKit delete failed for fileId=${fileId}:`, message);
    return { deleted: false, error: message || "ImageKit delete failed" };
  }
}

module.exports = {
  uploadMenuImage,
  deleteMenuImage,
  hasValidImageMagicBytes,
};
