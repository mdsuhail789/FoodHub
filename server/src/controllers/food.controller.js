const foodService = require("../services/food.service");

// GET /api/foods
async function getFoods(req, res) {
  const result = await foodService.getFoods(req.query);
  res.json(result);
}

module.exports = {
  getFoods,
};
