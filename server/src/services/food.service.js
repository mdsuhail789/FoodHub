const MenuItem = require("../models/menuItem.model");
const getPagination = require("../utils/pagination");

const DEFAULT_FIELDS = "_id name description category price image isVeg isAvailable restaurant";
const GLOBAL_COUNT_CAP = 10000;

const SORT_MAP = {
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  rating: { rating: -1, _id: -1 },
  newest: { _id: -1 },
};

// Escapes regex metacharacters so user search input cannot break regex or trigger ReDoS
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildFoodFilter(query) {
  const filter = {};

  if (query.category) {
    filter.category = String(query.category).trim();
  }
  if (query.restaurant) {
    filter.restaurant = String(query.restaurant).trim();
  }
  if (query.isAvailable === "true" || query.isAvailable === "false") {
    filter.isAvailable = query.isAvailable === "true";
  }
  if (query.isVeg === "true" || query.isVeg === "false") {
    filter.isVeg = query.isVeg === "true";
  }

  const hasMin = query.minPrice !== undefined && query.minPrice !== "";
  const hasMax = query.maxPrice !== undefined && query.maxPrice !== "";
  if (hasMin || hasMax) {
    filter.price = {};
    if (hasMin) filter.price.$gte = Number(query.minPrice);
    if (hasMax) filter.price.$lte = Number(query.maxPrice);
  }

  const trimmedSearch = query.search ? String(query.search).trim() : "";
  if (trimmedSearch) {
    if (filter.restaurant) {
      // Single restaurant has ~20 items, so regex supports partial substrings in <5ms
      filter.name = { $regex: escapeRegex(trimmedSearch), $options: "i" };
    } else {
      // Global search across 20M items uses the { name: "text" } index
      filter.$text = { $search: trimmedSearch };
    }
  }

  return filter;
}

function buildFieldProjection(fieldsQuery) {
  if (!fieldsQuery || !String(fieldsQuery).trim()) {
    return DEFAULT_FIELDS;
  }

  const selected = String(fieldsQuery)
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);

  return selected.length > 0 ? selected.join(" ") : DEFAULT_FIELDS;
}

async function countMatchingFoods(filter) {
  if (Object.keys(filter).length === 0) {
    return MenuItem.estimatedDocumentCount();
  }
  if (filter.restaurant) {
    return MenuItem.countDocuments(filter);
  }
  // Capped aggregate count stops at GLOBAL_COUNT_CAP instead of scanning millions of keys
  const [res] = await MenuItem.aggregate([
    { $match: filter },
    { $limit: GLOBAL_COUNT_CAP },
    { $count: "total" },
  ]);
  return res?.total || 0;
}

async function getFoods(query) {
  const { page, limit, skip } = getPagination(query, 10, 50);
  const filter = buildFoodFilter(query);
  const projection = buildFieldProjection(query.fields);

  const isGlobalTextSearch = Boolean(filter.$text);
  // Avoid blocking textScore/newest sort across millions of text hits on default global search
  const useSort = !(isGlobalTextSearch && (!query.sort || query.sort === "newest"));
  const sort = SORT_MAP[query.sort] || SORT_MAP.newest;

  let findQuery = MenuItem.find(filter).select(projection);
  if (useSort) {
    findQuery = findQuery.sort(sort);
  }

  const [rows, totalRecords] = await Promise.all([
    findQuery.skip(skip).limit(limit + 1).lean(),
    countMatchingFoods(filter),
  ]);

  const hasNextPage = rows.length > limit;
  const foods = hasNextPage ? rows.slice(0, limit) : rows;
  const totalPages = Math.max(
    Math.ceil(totalRecords / limit),
    hasNextPage ? page + 1 : page
  );

  return {
    foods,
    totalRecords,
    currentPage: page,
    totalPages,
    hasNextPage,
  };
}

module.exports = {
  getFoods,
};
