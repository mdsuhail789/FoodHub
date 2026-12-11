const {
  addError,
  isValidObjectId,
  validatePaginationQuery,
} = require("./common.validation");

const ALLOWED_SORTS = ["price_asc", "price_desc", "rating", "newest"];
const ALLOWED_FIELDS = [
  "_id",
  "name",
  "description",
  "category",
  "price",
  "image",
  "isVeg",
  "isAvailable",
  "restaurant",
  "rating",
];

function getFoodsValidation(req) {
  const errors = [];
  const query = req.query || {};

  validatePaginationQuery(query, errors);

  if (query.restaurant !== undefined && query.restaurant !== "" && !isValidObjectId(query.restaurant)) {
    addError(errors, "query.restaurant", "restaurant must be a valid ObjectId");
  }

  if (query.category !== undefined && query.category !== "" && (typeof query.category !== "string" || query.category.trim().length > 60)) {
    addError(errors, "query.category", "category must be at most 60 characters");
  }

  let parsedMin;
  if (query.minPrice !== undefined && query.minPrice !== "") {
    parsedMin = Number(query.minPrice);
    if (!Number.isFinite(parsedMin) || parsedMin < 0) {
      addError(errors, "query.minPrice", "minPrice must be a non-negative number");
    }
  }

  let parsedMax;
  if (query.maxPrice !== undefined && query.maxPrice !== "") {
    parsedMax = Number(query.maxPrice);
    if (!Number.isFinite(parsedMax) || parsedMax < 0) {
      addError(errors, "query.maxPrice", "maxPrice must be a non-negative number");
    }
  }

  if (
    parsedMin !== undefined &&
    parsedMax !== undefined &&
    Number.isFinite(parsedMin) &&
    Number.isFinite(parsedMax) &&
    parsedMin > parsedMax
  ) {
    addError(errors, "query.minPrice", "minPrice cannot be greater than maxPrice");
  }

  if (query.isAvailable !== undefined && query.isAvailable !== "" && !["true", "false"].includes(query.isAvailable)) {
    addError(errors, "query.isAvailable", "isAvailable must be true or false");
  }

  if (query.isVeg !== undefined && query.isVeg !== "" && !["true", "false"].includes(query.isVeg)) {
    addError(errors, "query.isVeg", "isVeg must be true or false");
  }

  if (query.search !== undefined && (typeof query.search !== "string" || query.search.trim().length > 100)) {
    addError(errors, "query.search", "search must be at most 100 characters");
  }

  if (query.sort !== undefined && query.sort !== "" && !ALLOWED_SORTS.includes(query.sort)) {
    addError(errors, "query.sort", `sort must be one of: ${ALLOWED_SORTS.join(", ")}`);
  }

  if (query.fields !== undefined && query.fields !== "") {
    const requested = String(query.fields)
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);
    const invalid = requested.filter((f) => !ALLOWED_FIELDS.includes(f));
    if (invalid.length > 0) {
      addError(
        errors,
        "query.fields",
        `Invalid fields: ${invalid.join(", ")}. Allowed: ${ALLOWED_FIELDS.join(", ")}`
      );
    }
  }

  return errors;
}

module.exports = {
  getFoodsValidation,
  ALLOWED_SORTS,
  ALLOWED_FIELDS,
};
