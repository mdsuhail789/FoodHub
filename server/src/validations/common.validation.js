const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidObjectId(value) {
  return typeof value === "string" && OBJECT_ID_REGEX.test(value);
}

function isValidEmail(value) {
  return typeof value === "string" && EMAIL_REGEX.test(value.trim());
}

function isValidDateString(value) {
  if (typeof value !== "string" || !DATE_REGEX.test(value.trim())) return false;
  const parsed = new Date(`${value.trim()}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime());
}

function addError(errors, field, message) {
  errors.push({ field, message });
}

function validatePaginationQuery(query = {}, errors) {
  if (query.page !== undefined && query.page !== "") {
    const page = Number(query.page);
    if (!Number.isInteger(page) || page < 1) {
      addError(errors, "query.page", "page must be a positive whole number");
    }
  }
  if (query.limit !== undefined && query.limit !== "") {
    const limit = Number(query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      addError(errors, "query.limit", "limit must be between 1 and 50");
    }
  }
}

module.exports = {
  isValidObjectId,
  isValidEmail,
  isValidDateString,
  addError,
  validatePaginationQuery,
};
