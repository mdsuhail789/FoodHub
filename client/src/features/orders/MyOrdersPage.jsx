import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Receipt } from "lucide-react";
import { getApiErrorMessage } from "../../api/axios";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Pagination } from "../../components/ui/Pagination";
import { ListSkeleton } from "../../components/ui/Skeleton";
import { usePagination } from "../../hooks/usePagination";
import { useAuth } from "../auth/useAuth";
import { OrderCard } from "./components/OrderCard";
import { ReviewModal } from "./components/ReviewModal";
import { useMyOrders } from "./hooks/useMyOrders";
import { payOrderWithRazorpay } from "./payOrderWithRazorpay";

export function MyOrdersPage() {
  const { user } = useAuth();
  const location = useLocation();
  const { page, setPage } = usePagination(1, 10);
  const { orders, total, totalPages, loading, error, refetch } = useMyOrders(page, 10);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reviewedIds, setReviewedIds] = useState(() => new Set());
  const [payingOrderId, setPayingOrderId] = useState(null);
  const [paymentMessage, setPaymentMessage] = useState(location.state?.paymentNotice || "");

  function handleReviewSuccess(orderId) {
    setReviewedIds((prev) => new Set([...prev, orderId]));
  }

  async function handlePayNow(order) {
    setPaymentMessage("");
    setPayingOrderId(order._id);
    try {
      const outcome = await payOrderWithRazorpay({ order, user });
      if (outcome.verified) {
        setPaymentMessage("Payment verified successfully!");
        await refetch();
      }
    } catch (err) {
      setPaymentMessage(getApiErrorMessage(err, "Payment failed"));
    } finally {
      setPayingOrderId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">My Orders</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track live order statuses, complete online payments, and review delivered meals ({total} total).
        </p>
      </div>

      {paymentMessage && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 shadow-sm">
          {paymentMessage}
        </div>
      )}

      <ErrorAlert message={error} />

      {loading ? (
        <ListSkeleton count={3} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No orders yet"
          description="Explore restaurants and place your first order."
          action={
            <Link to="/">
              <Button>Browse Restaurants</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                reviewed={reviewedIds.has(order._id)}
                payingOrderId={payingOrderId}
                onPayClick={handlePayNow}
                onReviewClick={setSelectedOrder}
              />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ReviewModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onSuccess={handleReviewSuccess}
      />
    </div>
  );
}
