import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../../api/axios";
import { orderApi } from "../../api/order.api";
import { Button } from "../../components/ui/Button";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Modal } from "../../components/ui/Modal";
import { PAYMENT_METHODS } from "../../constants/paymentMethods";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuth } from "../auth/useAuth";
import { payOrderWithRazorpay } from "../orders/payOrderWithRazorpay";
import { useCart } from "./useCart";

export function CheckoutModal({ open, onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { restaurant, items, totalAmount, clearCart, setIsDrawerOpen } = useCart();
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (!restaurant || items.length === 0) return;

    setSubmitting(true);
    setError("");
    try {
      const { order } = await orderApi.create({
        restaurantId: restaurant._id,
        paymentMethod,
        items: items.map((entry) => ({
          menuItemId: entry.menuItem._id,
          quantity: entry.quantity,
        })),
      });

      if (paymentMethod === "cod") {
        clearCart();
        onClose();
        setIsDrawerOpen(false);
        navigate("/orders");
        return;
      }

      clearCart();
      onClose();
      setIsDrawerOpen(false);

      try {
        await payOrderWithRazorpay({ order, user });
      } catch (payErr) {
        navigate("/orders", {
          state: {
            paymentNotice: getApiErrorMessage(
              payErr,
              "Payment incomplete. You can retry from My Orders."
            ),
          },
        });
        return;
      }

      navigate("/orders");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to place order"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Confirm Order">
      <form onSubmit={handlePlaceOrder} className="space-y-4">
        <ErrorAlert message={error} />

        <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4 text-sm">
          <p className="font-bold text-slate-900">{restaurant?.name}</p>
          <p className="mt-0.5 text-slate-500">
            {items.length} item types · Total computed securely on server
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-800">Payment Method</p>
          <div className="grid grid-cols-1 gap-2">
            {PAYMENT_METHODS.map((method) => (
              <label
                key={method.value}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors cursor-pointer ${
                  paymentMethod === method.value
                    ? "border-[#F97316] bg-orange-50 font-semibold text-[#F97316]"
                    : "border-slate-200 hover:bg-orange-50/40"
                }`}
              >
                <span>{method.label}</span>
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.value}
                  checked={paymentMethod === method.value}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="accent-[#F97316]"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">Payable</span>
          <span className="text-lg font-extrabold text-slate-900">
            {formatCurrency(totalAmount)}
          </span>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting
              ? "Processing..."
              : paymentMethod === "cod"
              ? "Place COD Order"
              : "Place Order & Pay"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
