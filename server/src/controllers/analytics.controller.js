const Order = require("../models/order.model");
const PlatformStat = require("../models/platformStat.model");
const Restaurant = require("../models/restaurant.model");
const Review = require("../models/review.model");
const findOwnedRestaurant = require("../utils/ownership");
const getPagination = require("../utils/pagination");

const PLATFORM_STAT_TTL_MS = 60 * 60 * 1000;
const SEARCH_FACET_TTL_MS = 60 * 1000;
const SEARCH_FACET_MAX_ENTRIES = 100;
const pendingPlatformRefreshes = new Map();
const searchFacetCache = new Map();

const IST_TIMEZONE = "Asia/Kolkata";
const IST_OFFSET_SUFFIX = "+05:30";

function parseIstDateBoundary(dateStr, endOfDay = false) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return null;
  }
  const time = endOfDay ? "23:59:59.999" : "00:00:00.000";
  const parsed = new Date(`${dateStr.trim()}T${time}${IST_OFFSET_SUFFIX}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatIstDateString(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

// TASK 1: Daily revenue
// GET /api/analytics/restaurants/:id/revenue?from=2026-01-01&to=2026-01-31
async function getRevenue(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  let toDate = new Date();
  if (req.query.to) {
    toDate = parseIstDateBoundary(req.query.to, true);
    if (!toDate) {
      return res.status(400).json({ message: "Invalid 'to' date. Use YYYY-MM-DD." });
    }
  }

  let fromDate;
  if (req.query.from) {
    fromDate = parseIstDateBoundary(req.query.from, false);
    if (!fromDate) {
      return res.status(400).json({ message: "Invalid 'from' date. Use YYYY-MM-DD." });
    }
  } else {
    const thirtyDaysAgo = new Date(toDate.getTime() - 29 * 24 * 60 * 60 * 1000);
    fromDate = parseIstDateBoundary(formatIstDateString(thirtyDaysAgo), false);
  }

  if (fromDate > toDate) {
    return res.status(400).json({ message: "'from' date cannot be after 'to' date." });
  }

  const days = await Order.aggregate([
    {
      $match: {
        restaurant: restaurant._id,
        status: "delivered",
        createdAt: { $gte: fromDate, $lte: toDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: IST_TIMEZONE,
          },
        },
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        date: "$_id",
        revenue: 1,
        orders: 1,
      },
    },
  ]);

  let totalRevenue = 0;
  let totalOrders = 0;
  for (const day of days) {
    totalRevenue += day.revenue;
    totalOrders += day.orders;
  }

  res.json({
    restaurantId: restaurant._id,
    from: formatIstDateString(fromDate),
    to: formatIstDateString(toDate),
    totalRevenue,
    totalOrders,
    days,
  });
}

// TASK 2: Top dishes
// GET /api/analytics/restaurants/:id/top-dishes?limit=5
async function getTopDishes(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const parsedLimit = parseInt(req.query.limit, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 5;

  const dishes = await Order.aggregate([
    {
      $match: {
        restaurant: restaurant._id,
        status: "delivered",
      },
    },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.menuItem",
        name: { $first: "$items.name" },
        quantitySold: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { revenue: -1, quantitySold: -1 } },
    { $limit: limit },
    {
      $project: {
        _id: 0,
        menuItemId: "$_id",
        name: 1,
        quantitySold: 1,
        revenue: 1,
      },
    },
  ]);

  res.json({ dishes });
}

// TASK 3: Peak hours
// GET /api/analytics/restaurants/:id/peak-hours
async function getPeakHours(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const grouped = await Order.aggregate([
    { $match: { restaurant: restaurant._id } },
    {
      $group: {
        _id: { $hour: { date: "$createdAt", timezone: IST_TIMEZONE } },
        orders: { $sum: 1 },
      },
    },
  ]);

  const countsByHour = new Map(grouped.map((row) => [row._id, row.orders]));
  const hours = [];
  let peakHour = 0;
  let maxOrders = -1;

  for (let h = 0; h < 24; h++) {
    const orders = countsByHour.get(h) || 0;
    hours.push({ hour: h, orders });
    if (orders > maxOrders) {
      maxOrders = orders;
      peakHour = h;
    }
  }

  res.json({ hours, peakHour });
}

// TASK 4: Status breakdown
// GET /api/analytics/restaurants/:id/status-breakdown
async function getStatusBreakdown(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const grouped = await Order.aggregate([
    { $match: { restaurant: restaurant._id } },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  const total = grouped.reduce((sum, item) => sum + item.count, 0);
  const statuses = grouped.map((item) => ({
    status: item._id,
    count: item.count,
    percentage: total > 0 ? Number(((item.count / total) * 100).toFixed(1)) : 0,
  }));

  res.json({ total, statuses });
}

// TASK 5: Top customers
// GET /api/analytics/restaurants/:id/top-customers
async function getTopCustomers(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const customers = await Order.aggregate([
    {
      $match: {
        restaurant: restaurant._id,
        status: "delivered",
      },
    },
    {
      $group: {
        _id: "$customer",
        orders: { $sum: 1 },
        totalSpent: { $sum: "$totalAmount" },
      },
    },
    { $sort: { totalSpent: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
        pipeline: [{ $project: { name: 1, email: 1, _id: 0 } }],
      },
    },
    { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 0,
        customerId: "$_id",
        name: { $ifNull: ["$user.name", "Customer"] },
        email: { $ifNull: ["$user.email", ""] },
        orders: 1,
        totalSpent: 1,
      },
    },
  ]);

  res.json({ customers });
}

// TASK 6: Ratings summary
// GET /api/analytics/restaurants/:id/ratings
async function getRatings(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const [facetResult] = await Review.aggregate([
    { $match: { restaurant: restaurant._id } },
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              averageRating: { $avg: "$rating" },
              totalReviews: { $sum: 1 },
            },
          },
        ],
        byStar: [
          {
            $group: {
              _id: "$rating",
              count: { $sum: 1 },
            },
          },
        ],
        latestReviews: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: "users",
              localField: "customer",
              foreignField: "_id",
              as: "user",
              pipeline: [{ $project: { name: 1, _id: 0 } }],
            },
          },
          { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 0,
              rating: 1,
              comment: 1,
              createdAt: 1,
              customerName: { $ifNull: ["$user.name", "Customer"] },
            },
          },
        ],
      },
    },
  ]);

  const summary = facetResult?.summary?.[0] || { averageRating: 0, totalReviews: 0 };
  const stars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const row of facetResult?.byStar || []) {
    if (row._id >= 1 && row._id <= 5) {
      stars[String(row._id)] = row.count;
    }
  }

  res.json({
    averageRating: summary.totalReviews > 0 ? Number(summary.averageRating.toFixed(1)) : 0,
    totalReviews: summary.totalReviews,
    stars,
    latestReviews: facetResult?.latestReviews || [],
  });
}

async function computeCityRevenue() {
  const cities = await Order.aggregate([
    { $match: { status: "delivered" } },
    {
      $project: {
        _id: 0,
        restaurant: 1,
        totalAmount: 1,
      },
    },
    {
      $group: {
        _id: "$restaurant",
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "restaurants",
        localField: "_id",
        foreignField: "_id",
        as: "restaurantDoc",
        pipeline: [{ $project: { city: 1, _id: 0 } }],
      },
    },
    { $unwind: "$restaurantDoc" },
    {
      $group: {
        _id: "$restaurantDoc.city",
        revenue: { $sum: "$revenue" },
        orders: { $sum: "$orders" },
      },
    },
    { $sort: { revenue: -1 } },
    {
      $project: {
        _id: 0,
        city: "$_id",
        revenue: 1,
        orders: 1,
      },
    },
  ]);

  return { cities };
}

async function computeMonthlyTrend() {
  const now = new Date();
  const startMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));

  const months = await Order.aggregate([
    {
      $match: {
        status: "delivered",
        createdAt: { $gte: startMonth },
      },
    },
    {
      $project: {
        _id: 0,
        createdAt: 1,
        totalAmount: 1,
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m",
            date: "$createdAt",
            timezone: IST_TIMEZONE,
          },
        },
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        month: "$_id",
        revenue: 1,
        orders: 1,
      },
    },
  ]);

  return { months };
}

async function refreshPlatformStat(key, computeFn) {
  if (pendingPlatformRefreshes.has(key)) {
    return pendingPlatformRefreshes.get(key);
  }
  const job = (async () => {
    const data = await computeFn();
    await PlatformStat.findOneAndUpdate(
      { key },
      { key, data, updatedAt: new Date() },
      { upsert: true, returnDocument: "after" }
    );
    return data;
  })().finally(() => {
    pendingPlatformRefreshes.delete(key);
  });

  pendingPlatformRefreshes.set(key, job);
  return job;
}

async function getCachedPlatformStat(key, computeFn) {
  const cached = await PlatformStat.findOne({ key }).lean();
  if (cached) {
    const isStale = Date.now() - new Date(cached.updatedAt).getTime() > PLATFORM_STAT_TTL_MS;
    if (isStale) {
      refreshPlatformStat(key, computeFn).catch((err) =>
        console.error(`Background refresh failed for ${key}:`, err.message)
      );
    }
    return cached.data;
  }
  return refreshPlatformStat(key, computeFn);
}

// TASK 7: Revenue per city (platform)
// GET /api/analytics/platform/city-revenue
async function getCityRevenue(req, res) {
  const data = await getCachedPlatformStat("city-revenue", computeCityRevenue);
  res.json(data);
}

// TASK 8: Monthly trend (platform)
// GET /api/analytics/platform/monthly-trend
async function getMonthlyTrend(req, res) {
  const data = await getCachedPlatformStat("monthly-trend", computeMonthlyTrend);
  res.json(data);
}

async function getSearchFacets(match, cacheKey) {
  const cached = searchFacetCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < SEARCH_FACET_TTL_MS) {
    return cached.value;
  }

  const [facetDoc] = await Restaurant.aggregate([
    { $match: match },
    {
      $facet: {
        totalCount: [{ $count: "total" }],
        cuisineCounts: [
          { $unwind: "$cuisines" },
          { $group: { _id: "$cuisines", count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $project: { _id: 0, cuisine: "$_id", count: 1 } },
        ],
      },
    },
  ]);

  const value = {
    total: facetDoc?.totalCount?.[0]?.total || 0,
    cuisineCounts: facetDoc?.cuisineCounts || [],
  };

  if (searchFacetCache.size >= SEARCH_FACET_MAX_ENTRIES) {
    const oldestKey = searchFacetCache.keys().next().value;
    searchFacetCache.delete(oldestKey);
  }
  searchFacetCache.set(cacheKey, { ts: Date.now(), value });

  return value;
}

// TASK 9: Restaurant search with facets
// GET /api/restaurants/search?q=biryani&city=Pune&cuisine=Biryani&page=1
async function searchRestaurants(req, res) {
  const { page, limit, skip } = getPagination(req.query, 10, 50);
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
  const cuisine = typeof req.query.cuisine === "string" ? req.query.cuisine.trim() : "";

  const match = {};
  if (q) {
    match.$text = { $search: q };
  }
  if (city) {
    match.city = city;
  }
  if (cuisine) {
    match.cuisines = cuisine;
  }

  const sortStage = q
    ? { score: { $meta: "textScore" }, name: 1, _id: 1 }
    : { name: 1, _id: 1 };

  const findProjection = q
    ? { name: 1, city: 1, area: 1, cuisines: 1, isOpen: 1, location: 1, score: { $meta: "textScore" } }
    : { name: 1, city: 1, area: 1, cuisines: 1, isOpen: 1, location: 1 };

  const cacheKey = JSON.stringify({ q, city, cuisine });

  const [results, facets] = await Promise.all([
    Restaurant.find(match, findProjection)
      .sort(sortStage)
      .skip(skip)
      .limit(limit)
      .lean(),
    getSearchFacets(match, cacheKey),
  ]);

  res.json({
    page,
    total: facets.total,
    results,
    cuisineCounts: facets.cuisineCounts,
  });
}

// TASK 10: Nearby restaurants
// GET /api/restaurants/nearby?lng=77.4126&lat=23.2599&radius=3000
async function getNearbyRestaurants(req, res) {
  const longitude = Number(req.query.lng);
  const latitude = Number(req.query.lat);

  const validCoords =
    req.query.lng !== undefined &&
    req.query.lat !== undefined &&
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90;

  if (!validCoords) {
    return res.status(400).json({ message: "Valid lng and lat query params are required" });
  }

  const parsedRadius = Number(req.query.radius);
  const radius =
    Number.isFinite(parsedRadius) && parsedRadius > 0
      ? Math.min(parsedRadius, 50000)
      : 5000;

  const restaurants = await Restaurant.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: [longitude, latitude] },
        distanceField: "distanceInMeters",
        maxDistance: radius,
        spherical: true,
      },
    },
    { $limit: 50 },
    {
      $project: {
        name: 1,
        city: 1,
        area: 1,
        cuisines: 1,
        isOpen: 1,
        location: 1,
        distanceInMeters: { $round: ["$distanceInMeters", 0] },
      },
    },
  ]);

  res.json({ count: restaurants.length, restaurants });
}

async function warmPlatformStats() {
  await Promise.all([
    refreshPlatformStat("city-revenue", computeCityRevenue),
    refreshPlatformStat("monthly-trend", computeMonthlyTrend),
  ]);
}

module.exports = {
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
  warmPlatformStats,
};
