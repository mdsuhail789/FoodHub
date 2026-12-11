const express = require("express");
const {
  getRestaurants,
  getMyRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  getRestaurantRevenue,
  getTopCustomers,
} = require("../controllers/restaurant.controller");
const { getMenu, createMenuItem, updateMenuItem, deleteMenuItem } = require("../controllers/menu.controller");
const { getRestaurantOrders } = require("../controllers/order.controller");
const { getRestaurantReviews } = require("../controllers/review.controller");
const { authUser, authorize } = require("../middlewares/auth.middleware");
const { uploadMenuImage } = require("../middlewares/upload.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  listRestaurantsValidation,
  restaurantIdParamValidation,
  createRestaurantValidation,
  updateRestaurantValidation,
} = require("../validations/restaurant.validation");
const {
  getMenuValidation,
  createMenuItemValidation,
  updateMenuItemValidation,
  menuItemParamsValidation,
} = require("../validations/menu.validation");
const { restaurantOrdersValidation } = require("../validations/order.validation");
const { restaurantReviewsValidation } = require("../validations/review.validation");
const { revenueQueryValidation } = require("../validations/analytics.validation");

const router = express.Router();

// Restaurants
router.get("/", validate(listRestaurantsValidation), getRestaurants);
router.get("/my", authUser, authorize("owner"), getMyRestaurants);
router.get("/:id", validate(restaurantIdParamValidation), getRestaurantById);
router.post("/", authUser, authorize("owner"), validate(createRestaurantValidation), createRestaurant);
router.patch("/:id", authUser, authorize("owner"), validate(updateRestaurantValidation), updateRestaurant);
router.delete("/:id", authUser, authorize("owner"), validate(restaurantIdParamValidation), deleteRestaurant);

// Menu of a restaurant
router.get("/:id/menu", validate(getMenuValidation), getMenu);
router.post("/:id/menu", authUser, authorize("owner"), uploadMenuImage, validate(createMenuItemValidation), createMenuItem);
router.patch("/:id/menu/:itemId", authUser, authorize("owner"), uploadMenuImage, validate(updateMenuItemValidation), updateMenuItem);
router.delete("/:id/menu/:itemId", authUser, authorize("owner"), validate(menuItemParamsValidation), deleteMenuItem);

// Orders of a restaurant (owner dashboard)
router.get("/:id/orders", authUser, authorize("owner"), validate(restaurantOrdersValidation), getRestaurantOrders);

// Reviews of a restaurant
router.get("/:id/reviews", validate(restaurantReviewsValidation), getRestaurantReviews);

// Revenue & top customers of a restaurant (owner dashboard)
router.get("/:id/revenue", authUser, authorize("owner"), validate(revenueQueryValidation), getRestaurantRevenue);
router.get("/:id/top-customers", authUser, authorize("owner"), validate(restaurantIdParamValidation), getTopCustomers);

module.exports = router;
