const express = require("express");
const { createOrder, getMyOrders, updateOrderStatus } = require("../controllers/order.controller");
const { authUser, authorize } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  createOrderValidation,
  myOrdersValidation,
  updateOrderStatusValidation,
} = require("../validations/order.validation");

const router = express.Router();

router.post("/", authUser, authorize("customer"), validate(createOrderValidation), createOrder);
router.get("/my", authUser, authorize("customer"), validate(myOrdersValidation), getMyOrders);
router.patch("/:id/status", authUser, authorize("owner"), validate(updateOrderStatusValidation), updateOrderStatus);

module.exports = router;
