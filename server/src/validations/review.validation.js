const {
  addError,
  isValidObjectId,
  validatePaginationQuery,
} = require("./common.validation");

function createReviewValidation(req) {
  const errors = [];
  const { orderId, rating, comment } = req.body || {};

  if (!isValidObjectId(orderId)) {
    addError(errors, "body.orderId", "Valid orderId is required");
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    addError(errors, "body.rating", "rating must be a whole number from 1 to 5");
  }
  if (comment !== undefined && (typeof comment !== "string" || comment.trim().length > 500)) {
    addError(errors, "body.comment", "comment must be a string up to 500 characters");
  }

  return errors;
}

function restaurantReviewsValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }
  validatePaginationQuery(req.query || {}, errors);
  return errors;
}

module.exports = {
  createReviewValidation,
  restaurantReviewsValidation,
};
