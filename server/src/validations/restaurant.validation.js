const {
  addError,
  isValidObjectId,
  validatePaginationQuery,
} = require("./common.validation");

function listRestaurantsValidation(req) {
  const errors = [];
  const query = req.query || {};
  validatePaginationQuery(query, errors);

  if (query.city !== undefined && query.city !== "" && (typeof query.city !== "string" || query.city.trim().length > 60)) {
    addError(errors, "query.city", "city must be at most 60 characters");
  }

  return errors;
}

function restaurantIdParamValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }
  return errors;
}

function createRestaurantValidation(req) {
  const errors = [];
  const { name, city, area, cuisines, lng, lat, isOpen } = req.body || {};

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
    addError(errors, "body.name", "Restaurant name must be between 2 and 120 characters");
  }
  if (typeof city !== "string" || city.trim().length < 2 || city.trim().length > 60) {
    addError(errors, "body.city", "City must be between 2 and 60 characters");
  }
  if (area !== undefined && (typeof area !== "string" || area.trim().length > 100)) {
    addError(errors, "body.area", "Area must be a string up to 100 characters");
  }
  if (cuisines !== undefined) {
    if (!Array.isArray(cuisines) || cuisines.length > 10 || cuisines.some((c) => typeof c !== "string" || !c.trim())) {
      addError(errors, "body.cuisines", "cuisines must be an array of up to 10 non-empty strings");
    }
  }

  const longitude = Number(lng);
  const latitude = Number(lat);
  if (lng === undefined || lng === "" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    addError(errors, "body.lng", "Valid lng between -180 and 180 is required");
  }
  if (lat === undefined || lat === "" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    addError(errors, "body.lat", "Valid lat between -90 and 90 is required");
  }
  if (isOpen !== undefined && typeof isOpen !== "boolean") {
    addError(errors, "body.isOpen", "isOpen must be a boolean");
  }

  return errors;
}

function updateRestaurantValidation(req) {
  const errors = [];
  if (!isValidObjectId(req.params?.id)) {
    addError(errors, "params.id", "Invalid restaurant id");
  }

  const body = req.body || {};
  const allowedKeys = ["name", "city", "area", "cuisines", "lng", "lat", "isOpen"];
  const hasAnyField = allowedKeys.some((key) => body[key] !== undefined);
  if (!hasAnyField) {
    addError(errors, "body", "At least one field must be provided for update");
    return errors;
  }

  if (body.name !== undefined && (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 120)) {
    addError(errors, "body.name", "Restaurant name must be between 2 and 120 characters");
  }
  if (body.city !== undefined && (typeof body.city !== "string" || body.city.trim().length < 2 || body.city.trim().length > 60)) {
    addError(errors, "body.city", "City must be between 2 and 60 characters");
  }
  if (body.area !== undefined && (typeof body.area !== "string" || body.area.trim().length > 100)) {
    addError(errors, "body.area", "Area must be a string up to 100 characters");
  }
  if (body.cuisines !== undefined) {
    if (!Array.isArray(body.cuisines) || body.cuisines.length > 10 || body.cuisines.some((c) => typeof c !== "string" || !c.trim())) {
      addError(errors, "body.cuisines", "cuisines must be an array of up to 10 non-empty strings");
    }
  }
  if ((body.lng === undefined) !== (body.lat === undefined)) {
    addError(errors, "body", "Both lng and lat must be provided together");
  } else if (body.lng !== undefined) {
    const longitude = Number(body.lng);
    const latitude = Number(body.lat);
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      addError(errors, "body.lng", "lng must be between -180 and 180");
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      addError(errors, "body.lat", "lat must be between -90 and 90");
    }
  }
  if (body.isOpen !== undefined && typeof body.isOpen !== "boolean") {
    addError(errors, "body.isOpen", "isOpen must be a boolean");
  }

  return errors;
}

module.exports = {
  listRestaurantsValidation,
  restaurantIdParamValidation,
  createRestaurantValidation,
  updateRestaurantValidation,
};
