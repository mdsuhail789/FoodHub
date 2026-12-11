const { addError, isValidObjectId } = require("./common.validation");

function createPaymentOrderValidation(req) {
  const errors = [];
  const { orderId } = req.body || {};

  if (!isValidObjectId(orderId)) {
    addError(errors, "body.orderId", "Valid orderId is required");
  }

  return errors;
}

function verifyPaymentValidation(req) {
  const errors = [];
  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body || {};

  if (!isValidObjectId(orderId)) {
    addError(errors, "body.orderId", "Valid orderId is required");
  }
  if (typeof razorpay_order_id !== "string" || !razorpay_order_id.trim()) {
    addError(errors, "body.razorpay_order_id", "razorpay_order_id is required");
  }
  if (typeof razorpay_payment_id !== "string" || !razorpay_payment_id.trim()) {
    addError(errors, "body.razorpay_payment_id", "razorpay_payment_id is required");
  }
  if (typeof razorpay_signature !== "string" || !razorpay_signature.trim()) {
    addError(errors, "body.razorpay_signature", "razorpay_signature is required");
  }

  return errors;
}

function paymentByOrderValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.orderId)) {
    addError(errors, "params.orderId", "Valid orderId is required");
  }
  return errors;
}

module.exports = {
  createPaymentOrderValidation,
  verifyPaymentValidation,
  paymentByOrderValidation,
};
