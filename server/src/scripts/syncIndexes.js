const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/user.model");
const Restaurant = require("../models/restaurant.model");
const MenuItem = require("../models/menuItem.model");
const Order = require("../models/order.model");
const Review = require("../models/review.model");
const Payment = require("../models/payment.model");
const PlatformStat = require("../models/platformStat.model");
const { warmPlatformStats } = require("../controllers/analytics.controller");

async function syncAllIndexes() {
  await connectDB();

  const models = [
    ["User", User],
    ["Restaurant", Restaurant],
    ["MenuItem", MenuItem],
    ["Order", Order],
    ["Review", Review],
    ["Payment", Payment],
    ["PlatformStat", PlatformStat],
  ];

  for (const [name, Model] of models) {
    const start = Date.now();
    await Model.syncIndexes();
    const indexes = await Model.collection.indexes();
    console.log(`${name}: synced ${indexes.length} indexes in ${Date.now() - start}ms ->`, indexes.map((i) => i.name));
  }

  const warmStart = Date.now();
  await warmPlatformStats();
  console.log(`PlatformStat: warmed city-revenue and monthly-trend in ${Date.now() - warmStart}ms`);

  await mongoose.disconnect();
}

syncAllIndexes().catch((err) => {
  console.error("Failed to sync indexes:", err);
  process.exit(1);
});
