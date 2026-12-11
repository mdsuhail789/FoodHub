const {
  addError,
  isValidObjectId,
  validatePaginationQuery,
} = require("./common.validation");

function createOrderValidation(req) {
  const errors = [];
  const { restaurantId, paymentMethod, items } = req.body || {};

  if (!isValidObjectId(restaurantId)) {
    addError(errors, "body.restaurantId", "Valid restaurantId is required");
  }
  if (paymentMethod !== undefined && !["upi", "card", "cod"].includes(paymentMethod)) {
    addError(errors, "body.paymentMethod", "paymentMethod must be upi, card, or cod");
  }
  if (!Array.isArray(items) || items.length === 0) {
    addError(errors, "body.items", "An order needs at least one item");
  } else if (items.length > 50) {
    addError(errors, "body.items", "Too many items in one order");
  } else {
    items.forEach((item, index) => {
      if (!item || !isValidObjectId(item.menuItemId)) {
        addError(errors, `body.items.${index}.menuItemId`, "Valid menuItemId is required");
      }
      if (!item || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        addError(errors, `body.items.${index}.quantity`, "quantity must be a whole number from 1 to 20");
      }
    });
  }

  return errors;
}

function myOrdersValidation(req) {
  const errors = [];
  validatePaginationQuery(req.query || {}, errors);
  return errors;
}

function restaurantOrdersValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }

  const query = req.query || {};
  validatePaginationQuery(query, errors);
  if (query.status !== undefined && query.status !== "" && !["placed", "preparing", "delivered", "cancelled"].includes(query.status)) {
    addError(errors, "query.status", "status must be placed, preparing, delivered, or cancelled");
  }

  return errors;
}

function updateOrderStatusValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid order id");
  }
  const { status } = req.body || {};
  if (!["preparing", "delivered", "cancelled"].includes(status)) {
    addError(errors, "body.status", "status must be preparing, delivered, or cancelled");
  }
  return errors;
}

module.exports = {
  createOrderValidation,
  myOrdersValidation,
  restaurantOrdersValidation,
  updateOrderStatusValidation,
};
