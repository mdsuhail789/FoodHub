import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import { getApiErrorMessage } from "../../api/axios";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Pagination } from "../../components/ui/Pagination";
import { ListSkeleton } from "../../components/ui/Skeleton";
import { ORDER_STATUSES } from "../../constants/orderStatus";
import { usePagination } from "../../hooks/usePagination";
import { formatStatusLabel } from "../../utils/orderStatus";
import { LiveOrderTable } from "./components/LiveOrderTable";
import { OwnerRestaurantBar } from "./components/OwnerRestaurantBar";
import { useOwnerOrders } from "./hooks/useOwnerOrders";

export function ManageOrdersPage() {
  const { restaurants, selectedId, setSelectedId, attachRestaurantById } = useOutletContext();
  const { page, setPage, resetPage } = usePagination(1, 10);
  const [statusFilter, setStatusFilter] = useState("");
  const [actionError, setActionError] = useState("");

  const { orders, total, totalPages, loading, error, changeStatus } = useOwnerOrders(selectedId, {
    page,
    status: statusFilter,
  });

  async function handleStatusChange(orderId, nextStatus) {
    setActionError("");
    try {
      await changeStatus(orderId, nextStatus);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not update order status"));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Live Orders</h1>
          <p className="mt-1 text-sm text-slate-500">
            Transition orders from placed → preparing → delivered ({total} total).
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            resetPage();
          }}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#F97316] focus:outline-none"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {formatStatusLabel(s)}
            </option>
          ))}
        </select>
      </div>

      <OwnerRestaurantBar
        restaurants={restaurants}
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedId(id);
          resetPage();
        }}
        onAttachById={attachRestaurantById}
      />

      <ErrorAlert message={actionError || error} />

      {!selectedId ? (
        <EmptyState
          icon={ClipboardList}
          title="Select a restaurant first"
          description="Pick or link a restaurant above to view incoming orders."
        />
      ) : loading ? (
        <ListSkeleton count={4} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders found"
          description="No orders match the current restaurant and status filter."
        />
      ) : (
        <>
          <LiveOrderTable orders={orders} onStatusChange={handleStatusChange} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
