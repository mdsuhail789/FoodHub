import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../../../api/axios";
import { restaurantApi } from "../../../api/restaurant.api";
import { useDebounce } from "../../../hooks/useDebounce";

export function useRestaurants({ page, limit, city, cuisine, searchText, nearbyCoords, radius }) {
  const debouncedQuery = useDebounce(searchText.trim(), 400);
  const [restaurants, setRestaurants] = useState([]);
  const [cuisineCounts, setCuisineCounts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stubNotice, setStubNotice] = useState("");

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError("");
    setStubNotice("");

    try {
      if (nearbyCoords) {
        const data = await restaurantApi.nearby({
          lng: nearbyCoords.lng,
          lat: nearbyCoords.lat,
          radius: radius || 5000,
        });
        setRestaurants(data.restaurants || []);
        setTotal(data.count ?? (data.restaurants?.length || 0));
        setTotalPages(1);
        setCuisineCounts([]);
        return;
      }

      if (debouncedQuery || cuisine) {
        try {
          const data = await restaurantApi.search({
            q: debouncedQuery || undefined,
            city: city || undefined,
            cuisine: cuisine || undefined,
            page,
          });
          setRestaurants(data.results || []);
          setCuisineCounts(data.cuisineCounts || []);
          setTotal(data.total ?? 0);
          setTotalPages(Math.max(1, Math.ceil((data.total || 0) / 10)));
          return;
        } catch (searchErr) {
          if (searchErr.response?.status === 501) {
            setStubNotice(
              "GET /api/restaurants/search returned 501 (not implemented yet on backend). Showing city listing instead."
            );
          } else {
            throw searchErr;
          }
        }
      }

      const data = await restaurantApi.getAll({
        page,
        limit,
        city: city || undefined,
      });
      setRestaurants(data.restaurants || []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages || 1);
      setCuisineCounts([]);
    } catch (err) {
      if (err.response?.status === 501) {
        setStubNotice("GET /api/restaurants/nearby returned 501 (not implemented yet on backend).");
        setRestaurants([]);
        setTotal(0);
        setTotalPages(1);
      } else {
        setError(getApiErrorMessage(err, "Failed to load restaurants"));
      }
    } finally {
      setLoading(false);
    }
  }, [page, limit, city, cuisine, debouncedQuery, nearbyCoords, radius]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  return {
    restaurants,
    cuisineCounts,
    total,
    totalPages,
    loading,
    error,
    stubNotice,
    refetch: fetchList,
  };
}
