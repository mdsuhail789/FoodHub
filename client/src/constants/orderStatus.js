export const ORDER_STATUSES = ["placed", "preparing", "delivered", "cancelled"];

export const NEXT_ORDER_STATUSES = {
  placed: ["preparing", "cancelled"],
  preparing: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};
