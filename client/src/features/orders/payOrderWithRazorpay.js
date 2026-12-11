import { paymentApi } from "../../api/payment.api";
import { loadRazorpayScript } from "../../utils/loadRazorpay";

export async function payOrderWithRazorpay({ order, user }) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error("Unable to load Razorpay Checkout. Check your internet connection.");
  }

  const { keyId, razorpayOrder } = await paymentApi.createOrder(order._id);

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: keyId,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: "FoodHub",
      description: `Order #${order._id.slice(-6)}`,
      order_id: razorpayOrder.id,
      prefill: {
        name: user?.name || "",
        email: user?.email || "",
      },
      theme: {
        color: "#e23744",
      },
      handler: async (response) => {
        try {
          const verified = await paymentApi.verify({
            orderId: order._id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          resolve({ verified: true, order: verified.order });
        } catch (err) {
          reject(err);
        }
      },
      modal: {
        ondismiss: () => {
          resolve({ verified: false, cancelled: true });
        },
      },
    });

    rzp.on("payment.failed", (resp) => {
      reject(new Error(resp?.error?.description || "Payment failed"));
    });

    rzp.open();
  });
}
