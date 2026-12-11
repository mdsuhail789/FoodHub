const express = require("express");
const {
  getPaymentConfig,
  createPaymentOrder,
  verifyPayment,
  handleWebhook,
  getPaymentByOrder,
} = require("../controllers/payment.controller");
const { authUser, authorize } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  createPaymentOrderValidation,
  verifyPaymentValidation,
  paymentByOrderValidation,
} = require("../validations/payment.validation");

const router = express.Router();

router.get("/config", getPaymentConfig);
router.post("/webhook", handleWebhook);

router.post(
  "/create-order",
  authUser,
  authorize("customer"),
  validate(createPaymentOrderValidation),
  createPaymentOrder
);
router.post(
  "/verify",
  authUser,
  authorize("customer"),
  validate(verifyPaymentValidation),
  verifyPayment
);
router.get(
  "/order/:orderId",
  authUser,
  authorize("customer", "owner"),
  validate(paymentByOrderValidation),
  getPaymentByOrder
);

module.exports = router;
