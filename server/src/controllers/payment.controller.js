const paymentService = require("../services/payment.service");

// GET /api/payments/config
function getPaymentConfig(req, res) {
  res.json(paymentService.getPublicConfig());
}

// POST /api/payments/create-order  (customer)
async function createPaymentOrder(req, res) {
  const result = await paymentService.createPaymentOrder(req.body.orderId, req.user.id);
  res.status(201).json(result);
}

// POST /api/payments/verify  (customer)
async function verifyPayment(req, res) {
  const result = await paymentService.verifyPayment({
    orderId: req.body.orderId,
    customerId: req.user.id,
    razorpay_order_id: req.body.razorpay_order_id,
    razorpay_payment_id: req.body.razorpay_payment_id,
    razorpay_signature: req.body.razorpay_signature,
  });
  res.json(result);
}

// POST /api/payments/webhook  (Razorpay server-to-server)
async function handleWebhook(req, res) {
  const signature = req.headers["x-razorpay-signature"];
  const result = await paymentService.handleWebhook(req.rawBody, signature, req.body);
  res.json(result);
}

// GET /api/payments/order/:orderId  (customer or restaurant owner)
async function getPaymentByOrder(req, res) {
  const result = await paymentService.getPaymentByOrder(req.params.orderId, req.user);
  res.json(result);
}

module.exports = {
  getPaymentConfig,
  createPaymentOrder,
  verifyPayment,
  handleWebhook,
  getPaymentByOrder,
};
