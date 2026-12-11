const express = require("express");
const { getFoods } = require("../controllers/food.controller");
const validate = require("../middlewares/validate.middleware");
const { getFoodsValidation } = require("../validations/food.validation");

const router = express.Router();

router.get("/", validate(getFoodsValidation), getFoods);

module.exports = router;
