import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../../../api/axios";
import { restaurantApi } from "../../../api/restaurant.api";
import { useAuth } from "../../auth/useAuth";

export function useOwnerRestaurants() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRestaurants = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const myRes = await restaurantApi.getMy();
      const merged = myRes.restaurants || [];

      setRestaurants(merged);
      setSelectedId((prev) => {
        if (prev && merged.some((r) => r._id === prev)) return prev;
        return merged[0]?._id || "";
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load owner restaurants"));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  const attachRestaurantById = useCallback(
    async (restaurantId) => {
      const trimmed = restaurantId.trim();
      if (!trimmed || !user) return;
      const res = await restaurantApi.getById(trimmed);
      const found = res.restaurant;
      if (String(found.owner?._id || found.owner) !== String(user.id)) {
        throw new Error("This restaurant belongs to a different owner.");
      }
      setRestaurants((prev) =>
        prev.some((r) => r._id === found._id) ? prev : [found, ...prev]
      );
      setSelectedId(found._id);
      return found;
    },
    [user]
  );

  const registerCreatedRestaurant = useCallback((created) => {
    if (!created?._id) return;
    setRestaurants((prev) => [created, ...prev]);
    setSelectedId(created._id);
  }, []);

  const updateLocalRestaurant = useCallback((updated) => {
    setRestaurants((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
  }, []);

  const removeLocalRestaurant = useCallback((deletedId) => {
    setRestaurants((prev) => {
      const next = prev.filter((r) => r._id !== deletedId);
      setSelectedId((curr) => (curr === deletedId ? next[0]?._id || "" : curr));
      return next;
    });
  }, []);

  const selectedRestaurant = restaurants.find((r) => r._id === selectedId) || null;

  return {
    restaurants,
    selectedId,
    setSelectedId,
    selectedRestaurant,
    loading,
    error,
    attachRestaurantById,
    registerCreatedRestaurant,
    updateLocalRestaurant,
    removeLocalRestaurant,
    refetch: loadRestaurants,
  };
}
