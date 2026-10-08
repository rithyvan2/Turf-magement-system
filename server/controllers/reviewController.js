const mongoose = require("mongoose");
const Review = require("../models/Review");
const Booking = require("../models/Booking");
const Turf = require("../models/Turf");

// =====================================================
// CREATE REVIEW
// =====================================================

const createReview = async (req, res) => {
  try {
    const { turfId, bookingId, rating, comment } = req.body;

    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (!turfId || !bookingId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "Turf, booking, rating and comment are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(turfId) ||
      !mongoose.Types.ObjectId.isValid(bookingId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Turf ID or Booking ID",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (comment.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Review must contain at least 3 characters",
      });
    }

    // -------------------------------------------------
    // CHECK TURF
    // -------------------------------------------------

    const turf = await Turf.findById(turfId);

    if (!turf) {
      return res.status(404).json({
        success: false,
        message: "Turf not found",
      });
    }

    // -------------------------------------------------
    // CHECK BOOKING
    // -------------------------------------------------

    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.user.id,
      turf: turfId,
      status: {
        $ne: "Cancelled",
      },
    });

    if (!booking) {
      return res.status(403).json({
        success: false,
        message: "You can review only a turf you have booked",
      });
    }

    // -------------------------------------------------
    // CHECK EXISTING REVIEW
    // -------------------------------------------------

    const existingReview = await Review.findOne({
      user: req.user.id,
      booking: bookingId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this booking",
      });
    }

    // -------------------------------------------------
    // CREATE REVIEW
    // -------------------------------------------------

    const review = await Review.create({
      user: req.user.id,
      turf: turfId,
      booking: bookingId,
      rating: numericRating,
      comment: comment.trim(),
    });

    // -------------------------------------------------
    // UPDATE TURF RATING
    // -------------------------------------------------

    const ratingStats = await Review.aggregate([
      {
        $match: {
          turf: new mongoose.Types.ObjectId(turfId),
        },
      },
      {
        $group: {
          _id: "$turf",
          averageRating: {
            $avg: "$rating",
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    const averageRating =
      ratingStats.length > 0
        ? Number(ratingStats[0].averageRating.toFixed(1))
        : 0;

    const totalReviews =
      ratingStats.length > 0
        ? ratingStats[0].totalReviews
        : 0;

    turf.rating = averageRating;
    turf.totalReviews = totalReviews;

    await turf.save();

    // -------------------------------------------------
    // POPULATE REVIEW
    // -------------------------------------------------

    const populatedReview = await Review.findById(review._id)
      .populate("user", "name email")
      .populate("turf", "name");

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review: populatedReview,
      rating: averageRating,
      totalReviews,
    });
  } catch (error) {
    console.error("❌ Create Review Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this booking",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create review",
      error: error.message,
    });
  }
};

// =====================================================
// GET REVIEWS FOR TURF
// =====================================================

const getTurfReviews = async (req, res) => {
  try {
    const { turfId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(turfId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Turf ID",
      });
    }

    const reviews = await Review.find({
      turf: turfId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("❌ Get Turf Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
};

// =====================================================
// GET MY REVIEW FOR A BOOKING
// =====================================================

const getMyReview = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Booking ID",
      });
    }

    const review = await Review.findOne({
      booking: bookingId,
      user: req.user.id,
    }).populate("user", "name");

    return res.status(200).json({
      success: true,
      review: review || null,
    });
  } catch (error) {
    console.error("❌ Get My Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch review",
      error: error.message,
    });
  }
};

// =====================================================
// DELETE REVIEW
// =====================================================

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Review ID",
      });
    }

    const review = await Review.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const turfId = review.turf;

    await review.deleteOne();

    // Recalculate turf rating
    const ratingStats = await Review.aggregate([
      {
        $match: {
          turf: new mongoose.Types.ObjectId(turfId),
        },
      },
      {
        $group: {
          _id: "$turf",
          averageRating: {
            $avg: "$rating",
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    const turf = await Turf.findById(turfId);

    if (turf) {
      turf.rating =
        ratingStats.length > 0
          ? Number(ratingStats[0].averageRating.toFixed(1))
          : 0;

      turf.totalReviews =
        ratingStats.length > 0
          ? ratingStats[0].totalReviews
          : 0;

      await turf.save();
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("❌ Delete Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
      error: error.message,
    });
  }
};

module.exports = {
  createReview,
  getTurfReviews,
  getMyReview,
  deleteReview,
};