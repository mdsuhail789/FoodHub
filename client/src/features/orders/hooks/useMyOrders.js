import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../../../api/axios";
import { orderApi } from "../../../api/order.api";

export function useMyOrders(page, limit = 10) {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await orderApi.getMyOrders({ page, limit });
      setOrders(data.orders || []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load your orders"));
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return { orders, total, totalPages, loading, error, refetch: fetchOrders };
}
