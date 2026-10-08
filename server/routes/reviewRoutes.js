const express = require("express");

const {
  createReview,
  getTurfReviews,
  getMyReview,
  deleteReview,
} = require("../controllers/reviewController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// CREATE REVIEW
// =====================================================

router.post(
  "/",
  protect,
  createReview
);

// =====================================================
// GET ALL REVIEWS FOR TURF
// =====================================================

router.get(
  "/turf/:turfId",
  getTurfReviews
);

// =====================================================
// GET MY REVIEW FOR BOOKING
// =====================================================

router.get(
  "/my/:bookingId",
  protect,
  getMyReview
);

// =====================================================
// DELETE MY REVIEW
// =====================================================

router.delete(
  "/:id",
  protect,
  deleteReview
);

module.exports = router;