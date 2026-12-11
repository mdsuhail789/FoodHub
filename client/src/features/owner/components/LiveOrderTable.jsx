import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { NEXT_ORDER_STATUSES } from "../../../constants/orderStatus";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDateTime } from "../../../utils/formatDate";
import { formatStatusLabel, STATUS_BADGE_VARIANTS } from "../../../utils/orderStatus";

export function LiveOrderTable({ orders, onStatusChange }) {
  return (
    <Card className="overflow-hidden hover:shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-orange-50/50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Placed</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => {
              const nextActions = NEXT_ORDER_STATUSES[order.status] || [];
              return (
                <tr key={order._id} className="hover:bg-orange-50/30">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {order.customer?.name || "Customer"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {(order.items || [])
                      .map((i) => `${i.quantity}× ${i.name}`)
                      .join(", ")}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        {order.paymentMethod || "cod"}
                      </span>
                      <Badge
                        variant={
                          order.paymentStatus === "paid"
                            ? "success"
                            : order.paymentStatus === "failed"
                            ? "danger"
                            : "warning"
                        }
                      >
                        {formatStatusLabel(order.paymentStatus || "pending")}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_BADGE_VARIANTS[order.status] || "neutral"}>
                      {formatStatusLabel(order.status)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {nextActions.map((nextStatus) => (
                        <Button
                          key={nextStatus}
                          size="sm"
                          variant={nextStatus === "cancelled" ? "secondary" : "primary"}
                          onClick={() => onStatusChange(order._id, nextStatus)}
                        >
                          Mark {formatStatusLabel(nextStatus)}
                        </Button>
                      ))}
                      {nextActions.length === 0 && (
                        <span className="text-xs text-slate-400">Final</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
