export const STATUS_BADGE_VARIANTS = {
  placed: "info",
  preparing: "warning",
  delivered: "success",
  cancelled: "danger",
};

export function formatStatusLabel(status) {
  if (!status) return "";
  return status.charAt(0).toUpperCase() + status.slice(1);
}
