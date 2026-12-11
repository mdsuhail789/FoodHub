const express = require("express");
const { createReview } = require("../controllers/review.controller");
const { authUser, authorize } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const { createReviewValidation } = require("../validations/review.validation");

const router = express.Router();

router.post("/", authUser, authorize("customer"), validate(createReviewValidation), createReview);

module.exports = router;
