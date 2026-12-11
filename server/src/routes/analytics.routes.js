const express = require("express");
const {
  getRevenue,
  getTopDishes,
  getPeakHours,
  getStatusBreakdown,
  getTopCustomers,
  getRatings,
  getCityRevenue,
  getMonthlyTrend,
  searchRestaurants,
  getNearbyRestaurants,
} = require("../controllers/analytics.controller");
const { authUser, authorize } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  restaurantIdOnlyValidation,
  revenueQueryValidation,
  topDishesQueryValidation,
  searchRestaurantsValidation,
  nearbyRestaurantsValidation,
} = require("../validations/analytics.validation");

// This router is mounted at /api (see app.js), so paths below are full paths.
const router = express.Router();

const ownerOnly = [authUser, authorize("owner")];

// Restaurant analytics (owner dashboard)
router.get("/analytics/restaurants/:id/revenue", ...ownerOnly, validate(revenueQueryValidation), getRevenue);
router.get("/analytics/restaurants/:id/top-dishes", ...ownerOnly, validate(topDishesQueryValidation), getTopDishes);
router.get("/analytics/restaurants/:id/peak-hours", ...ownerOnly, validate(restaurantIdOnlyValidation), getPeakHours);
router.get("/analytics/restaurants/:id/status-breakdown", ...ownerOnly, validate(restaurantIdOnlyValidation), getStatusBreakdown);
router.get("/analytics/restaurants/:id/top-customers", ...ownerOnly, validate(restaurantIdOnlyValidation), getTopCustomers);
router.get("/analytics/restaurants/:id/ratings", ...ownerOnly, validate(restaurantIdOnlyValidation), getRatings);

// Platform analytics (any logged-in user)
router.get("/analytics/platform/city-revenue", authUser, getCityRevenue);
router.get("/analytics/platform/monthly-trend", authUser, getMonthlyTrend);

// Public restaurant discovery
router.get("/restaurants/search", validate(searchRestaurantsValidation), searchRestaurants);
router.get("/restaurants/nearby", validate(nearbyRestaurantsValidation), getNearbyRestaurants);

module.exports = router;
