const {
  addError,
  isValidDateString,
  isValidObjectId,
} = require("./common.validation");

function restaurantIdOnlyValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }
  return errors;
}

function revenueQueryValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }

  const { from, to } = req.query || {};
  if (from !== undefined && from !== "" && !isValidDateString(from)) {
    addError(errors, "query.from", "from must use YYYY-MM-DD format");
  }
  if (to !== undefined && to !== "" && !isValidDateString(to)) {
    addError(errors, "query.to", "to must use YYYY-MM-DD format");
  }

  return errors;
}

function topDishesQueryValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }

  const { limit } = req.query || {};
  if (limit !== undefined && limit !== "") {
    const numLimit = Number(limit);
    if (!Number.isInteger(numLimit) || numLimit < 1 || numLimit > 50) {
      addError(errors, "query.limit", "limit must be a whole number between 1 and 50");
    }
  }

  return errors;
}

function searchRestaurantsValidation(req) {
  const errors = [];
  const { q, city, cuisine, page } = req.query || {};

  if (q !== undefined && (typeof q !== "string" || q.trim().length > 100)) {
    addError(errors, "query.q", "q must be at most 100 characters");
  }
  if (city !== undefined && (typeof city !== "string" || city.trim().length > 60)) {
    addError(errors, "query.city", "city must be at most 60 characters");
  }
  if (cuisine !== undefined && (typeof cuisine !== "string" || cuisine.trim().length > 60)) {
    addError(errors, "query.cuisine", "cuisine must be at most 60 characters");
  }
  if (page !== undefined && page !== "") {
    const numPage = Number(page);
    if (!Number.isInteger(numPage) || numPage < 1) {
      addError(errors, "query.page", "page must be a positive whole number");
    }
  }

  return errors;
}

function nearbyRestaurantsValidation(req) {
  const errors = [];
  const { lng, lat, radius } = req.query || {};

  const longitude = Number(lng);
  const latitude = Number(lat);
  if (lng === undefined || lng === "" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    addError(errors, "query.lng", "Valid lng between -180 and 180 is required");
  }
  if (lat === undefined || lat === "" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    addError(errors, "query.lat", "Valid lat between -90 and 90 is required");
  }
  if (radius !== undefined && radius !== "") {
    const numRadius = Number(radius);
    if (!Number.isFinite(numRadius) || numRadius <= 0 || numRadius > 50000) {
      addError(errors, "query.radius", "radius must be a positive number up to 50000");
    }
  }

  return errors;
}

module.exports = {
  restaurantIdOnlyValidation,
  revenueQueryValidation,
  topDishesQueryValidation,
  searchRestaurantsValidation,
  nearbyRestaurantsValidation,
};
