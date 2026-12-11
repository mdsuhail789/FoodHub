const crypto = require("crypto");
const env = require("../config/env");
const { getRazorpayClient } = require("../config/razorpay");
const Order = require("../models/order.model");
const Payment = require("../models/payment.model");
const findOwnedRestaurant = require("../utils/ownership");

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Constant-time hex signature comparison to prevent timing attacks
function verifyHmacSignature(payload, secret, providedSignature) {
  if (!secret || typeof providedSignature !== "string") return false;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(providedSignature.trim(), "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

function getPublicConfig() {
  return {
    configured: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
    keyId: env.RAZORPAY_KEY_ID || null,
    currency: "INR",
  };
}

async function createPaymentOrder(orderId, customerId) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw createHttpError(404, "Order not found");
  }
  if (order.customer.toString() !== customerId) {
    throw createHttpError(403, "You can only pay for your own orders");
  }
  if (order.paymentMethod === "cod") {
    throw createHttpError(400, "Cash on Delivery orders do not require online payment");
  }
  if (order.status === "cancelled") {
    throw createHttpError(400, "Cannot pay for a cancelled order");
  }
  if (order.paymentStatus === "paid") {
    throw createHttpError(409, "Order is already paid");
  }

  // Always compute amount on the server from DB totalAmount (never trust client)
  const amountPaise = Math.round(order.totalAmount * 100);
  if (amountPaise < 100) {
    throw createHttpError(400, "Order amount must be at least 1 INR for online payment");
  }

  const razorpay = getRazorpayClient();
  const razorpayOrder = await razorpay.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: order._id.toString(),
    notes: {
      orderId: order._id.toString(),
      customerId: customerId.toString(),
    },
  });

  const payment = await Payment.create({
    order: order._id,
    customer: customerId,
    amount: order.totalAmount,
    amountPaise,
    currency: razorpayOrder.currency || "INR",
    gateway: "razorpay",
    razorpayOrderId: razorpayOrder.id,
    status: "created",
    method: order.paymentMethod,
  });

  return {
    keyId: env.RAZORPAY_KEY_ID,
    razorpayOrder: {
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt: razorpayOrder.receipt,
    },
    payment,
  };
}

async function verifyPayment({
  orderId,
  customerId,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw createHttpError(404, "Order not found");
  }
  if (order.customer.toString() !== customerId) {
    throw createHttpError(403, "You can only verify payments for your own orders");
  }

  const payment = await Payment.findOne({
    order: order._id,
    razorpayOrderId: razorpay_order_id,
  });
  if (!payment) {
    throw createHttpError(404, "Payment record not found for this order");
  }

  // Idempotency: return cleanly if already verified with this payment id
  if (payment.status === "paid" && payment.razorpayPaymentId === razorpay_payment_id) {
    return { message: "Payment already verified", order, payment };
  }
  if (order.paymentStatus === "paid") {
    throw createHttpError(409, "Order is already paid");
  }

  if (!env.RAZORPAY_KEY_SECRET) {
    throw createHttpError(503, "Razorpay secret is not configured");
  }

  const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
  const isValid = verifyHmacSignature(payload, env.RAZORPAY_KEY_SECRET, razorpay_signature);

  if (!isValid) {
    payment.status = "failed";
    payment.failureReason = "Invalid payment signature";
    order.paymentStatus = "failed";
    await Promise.all([payment.save(), order.save()]);
    throw createHttpError(400, "Invalid payment signature");
  }

  payment.razorpayPaymentId = razorpay_payment_id;
  payment.razorpaySignature = razorpay_signature;
  payment.status = "paid";
  payment.failureReason = "";
  order.paymentStatus = "paid";

  await Promise.all([payment.save(), order.save()]);

  const safePayment = payment.toObject();
  delete safePayment.razorpaySignature;

  return {
    message: "Payment verified successfully",
    order,
    payment: safePayment,
  };
}

async function handleWebhook(rawBody, signature, body) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    throw createHttpError(503, "Razorpay webhook secret is not configured");
  }
  if (!rawBody || !verifyHmacSignature(rawBody, env.RAZORPAY_WEBHOOK_SECRET, signature)) {
    throw createHttpError(400, "Invalid webhook signature");
  }

  const event = body?.event;
  const entity = body?.payload?.payment?.entity;
  if (!entity?.order_id) {
    return { received: true, ignored: true };
  }

  const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
  if (!payment) {
    return { received: true, ignored: true };
  }

  if (event === "payment.captured") {
    if (payment.status !== "paid") {
      payment.status = "paid";
      payment.razorpayPaymentId = entity.id || payment.razorpayPaymentId;
      payment.method = entity.method || payment.method;
      payment.failureReason = "";
      await payment.save();
    }
    await Order.updateOne(
      { _id: payment.order, paymentStatus: { $ne: "paid" } },
      { $set: { paymentStatus: "paid" } }
    );
  } else if (event === "payment.failed") {
    if (payment.status !== "paid") {
      payment.status = "failed";
      payment.razorpayPaymentId = entity.id || payment.razorpayPaymentId;
      payment.failureReason = entity.error_description || "Payment failed";
      await payment.save();

      await Order.updateOne(
        { _id: payment.order, paymentStatus: { $ne: "paid" } },
        { $set: { paymentStatus: "failed" } }
      );
    }
  }

  return { received: true, event };
}

async function getPaymentByOrder(orderId, user) {
  const order = await Order.findById(orderId).lean();
  if (!order) {
    throw createHttpError(404, "Order not found");
  }

  if (user.role === "customer") {
    if (order.customer.toString() !== user.id) {
      throw createHttpError(403, "You can only view payments for your own orders");
    }
  } else if (user.role === "owner") {
    const { error } = await findOwnedRestaurant(order.restaurant, user.id);
    if (error) {
      throw createHttpError(error.status, error.message);
    }
  }

  const payments = await Payment.find({ order: order._id })
    .sort({ createdAt: -1 })
    .lean();

  return {
    orderId: order._id,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount,
    payments,
  };
}

module.exports = {
  getPublicConfig,
  createPaymentOrder,
  verifyPayment,
  handleWebhook,
  getPaymentByOrder,
};
