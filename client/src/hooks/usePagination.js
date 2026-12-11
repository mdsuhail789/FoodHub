import { useCallback, useState } from "react";

export function usePagination(initialPage = 1, initialLimit = 12) {
  const [page, setPage] = useState(initialPage);
  const [limit] = useState(initialLimit);

  const resetPage = useCallback(() => setPage(1), []);

  return { page, limit, setPage, resetPage };
}
