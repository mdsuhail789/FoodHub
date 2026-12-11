const { addError, isValidObjectId } = require("./common.validation");

// Multipart form-data sends booleans as "true" / "false" strings
function parseBooleanField(value, fieldName, errors) {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  addError(errors, `body.${fieldName}`, `${fieldName} must be a boolean`);
  return undefined;
}

function getMenuValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }

  const { category, isVeg } = req.query || {};
  if (category !== undefined && category !== "" && (typeof category !== "string" || category.trim().length > 60)) {
    addError(errors, "query.category", "category must be at most 60 characters");
  }
  if (isVeg !== undefined && isVeg !== "" && !["true", "false"].includes(isVeg)) {
    addError(errors, "query.isVeg", "isVeg must be true or false");
  }

  return errors;
}

function createMenuItemValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }

  const body = req.body || {};
  const { name, description, category, price, isVeg, isAvailable } = body;

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
    addError(errors, "body.name", "Dish name must be between 2 and 120 characters");
  }
  if (description !== undefined && (typeof description !== "string" || description.trim().length > 500)) {
    addError(errors, "body.description", "description must be a string up to 500 characters");
  }
  if (category !== undefined && category !== "" && (typeof category !== "string" || category.trim().length > 60)) {
    addError(errors, "body.category", "category must be at most 60 characters");
  }

  const numPrice = Number(price);
  if (price === undefined || price === "" || !Number.isFinite(numPrice) || numPrice < 0 || numPrice > 100000) {
    addError(errors, "body.price", "price must be a number between 0 and 100000");
  }
  if (isVeg !== undefined && isVeg !== "") {
    const parsed = parseBooleanField(isVeg, "isVeg", errors);
    if (parsed !== undefined) body.isVeg = parsed;
  }
  if (isAvailable !== undefined && isAvailable !== "") {
    const parsed = parseBooleanField(isAvailable, "isAvailable", errors);
    if (parsed !== undefined) body.isAvailable = parsed;
  }

  return errors;
}

function updateMenuItemValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }
  if (!isValidObjectId(req.params?.itemId)) {
    addError(errors, "params.itemId", "Invalid menu item id");
  }

  const body = req.body || {};
  const allowedKeys = ["name", "description", "category", "price", "isVeg", "isAvailable"];
  const hasBodyField = allowedKeys.some((k) => body[k] !== undefined);
  if (!hasBodyField && !req.file) {
    addError(errors, "body", "At least one field or an image file must be provided for update");
    return errors;
  }

  if (body.name !== undefined && (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 120)) {
    addError(errors, "body.name", "Dish name must be between 2 and 120 characters");
  }
  if (body.description !== undefined && (typeof body.description !== "string" || body.description.trim().length > 500)) {
    addError(errors, "body.description", "description must be a string up to 500 characters");
  }
  if (body.category !== undefined && (typeof body.category !== "string" || body.category.trim().length < 1 || body.category.trim().length > 60)) {
    addError(errors, "body.category", "category must be between 1 and 60 characters");
  }
  if (body.price !== undefined) {
    const numPrice = Number(body.price);
    if (body.price === "" || !Number.isFinite(numPrice) || numPrice < 0 || numPrice > 100000) {
      addError(errors, "body.price", "price must be a number between 0 and 100000");
    }
  }
  if (body.isVeg !== undefined && body.isVeg !== "") {
    const parsed = parseBooleanField(body.isVeg, "isVeg", errors);
    if (parsed !== undefined) body.isVeg = parsed;
  }
  if (body.isAvailable !== undefined && body.isAvailable !== "") {
    const parsed = parseBooleanField(body.isAvailable, "isAvailable", errors);
    if (parsed !== undefined) body.isAvailable = parsed;
  }

  return errors;
}

function menuItemParamsValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }
  if (!isValidObjectId(req.params?.itemId)) {
    addError(errors, "params.itemId", "Invalid menu item id");
  }
  return errors;
}

module.exports = {
  getMenuValidation,
  createMenuItemValidation,
  updateMenuItemValidation,
  menuItemParamsValidation,
};
