import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../../../api/axios";
import { orderApi } from "../../../api/order.api";

export function useOwnerOrders(restaurantId, { page, status }) {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    if (!restaurantId) {
      setOrders([]);
      setTotal(0);
      setTotalPages(1);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await orderApi.getRestaurantOrders(restaurantId, {
        page,
        limit: 10,
        status: status || undefined,
      });
      setOrders(data.orders || []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load restaurant orders"));
    } finally {
      setLoading(false);
    }
  }, [restaurantId, page, status]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const changeStatus = useCallback(async (orderId, nextStatus) => {
    const res = await orderApi.updateStatus(orderId, nextStatus);
    setOrders((prev) =>
      prev.map((o) => (o._id === orderId ? { ...o, status: res.order.status } : o))
    );
  }, []);

  return { orders, total, totalPages, loading, error, changeStatus, refetch: fetchOrders };
}
