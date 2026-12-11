import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../../../api/axios";
import { menuApi } from "../../../api/menu.api";
import { restaurantApi } from "../../../api/restaurant.api";
import { reviewApi } from "../../../api/review.api";

export function useRestaurantDetail(restaurantId, { category, isVeg, reviewPage }) {
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewTotalPages, setReviewTotalPages] = useState(1);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [menuLoading, setMenuLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadRestaurant() {
      setLoading(true);
      setError("");
      try {
        const data = await restaurantApi.getById(restaurantId);
        if (active) setRestaurant(data.restaurant);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, "Failed to load restaurant"));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadRestaurant();
    return () => {
      active = false;
    };
  }, [restaurantId]);

  const loadMenu = useCallback(async () => {
    setMenuLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      if (isVeg !== "all") params.isVeg = isVeg === "veg";
      const data = await menuApi.getByRestaurant(restaurantId, params);
      setMenuItems(data.menuItems || []);
    } catch {
      setMenuItems([]);
    } finally {
      setMenuLoading(false);
    }
  }, [restaurantId, category, isVeg]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      try {
        const data = await reviewApi.getByRestaurant(restaurantId, { page: reviewPage, limit: 5 });
        if (active) {
          setReviews(data.reviews || []);
          setReviewTotalPages(data.totalPages || 1);
          setReviewTotal(data.total || 0);
        }
      } catch {
        if (active) setReviews([]);
      }
    }
    loadReviews();
    return () => {
      active = false;
    };
  }, [restaurantId, reviewPage]);

  return {
    restaurant,
    menuItems,
    reviews,
    reviewTotal,
    reviewTotalPages,
    loading,
    menuLoading,
    error,
  };
}
