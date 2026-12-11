import { CreditCard, Star } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDateTime } from "../../../utils/formatDate";
import { formatStatusLabel, STATUS_BADGE_VARIANTS } from "../../../utils/orderStatus";

const PAYMENT_STATUS_VARIANTS = {
  paid: "success",
  pending: "warning",
  failed: "danger",
  refunded: "info",
};

export function OrderCard({ order, onReviewClick, onPayClick, payingOrderId, reviewed }) {
  const restaurantName = order.restaurant?.name || "Restaurant";
  const paymentStatus = order.paymentStatus || "pending";
  const canPayOnline =
    order.paymentMethod !== "cod" &&
    order.status !== "cancelled" &&
    paymentStatus !== "paid";

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">{restaurantName}</h3>
          <p className="text-xs text-slate-500">
            {order.restaurant?.area ? `${order.restaurant.area}, ${order.restaurant.city} · ` : ""}
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={STATUS_BADGE_VARIANTS[order.status] || "neutral"}>
            {formatStatusLabel(order.status)}
          </Badge>
          <Badge variant="neutral">{String(order.paymentMethod || "cod").toUpperCase()}</Badge>
          <Badge variant={PAYMENT_STATUS_VARIANTS[paymentStatus] || "neutral"}>
            Payment: {formatStatusLabel(paymentStatus)}
          </Badge>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
        {(order.items || []).map((item, idx) => (
          <li key={`${item.menuItem}-${idx}`} className="flex justify-between">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span className="font-semibold text-slate-900">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div>
          <span className="text-xs text-slate-500">Total Amount</span>
          <p className="text-base font-extrabold text-slate-900">
            {formatCurrency(order.totalAmount)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canPayOnline && onPayClick && (
            <Button
              size="sm"
              disabled={payingOrderId === order._id}
              onClick={() => onPayClick(order)}
            >
              <CreditCard className="h-4 w-4" />
              {payingOrderId === order._id ? "Opening..." : "Pay Now"}
            </Button>
          )}

          {order.status === "delivered" &&
            (reviewed ? (
              <Badge variant="success">Reviewed</Badge>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => onReviewClick(order)}>
                <Star className="h-4 w-4 text-amber-500" />
                Rate & Review
              </Button>
            ))}
        </div>
      </div>
    </Card>
  );
}
