const express = require("express");

const router = express.Router();

const {
  createBooking,
  getAllBookings,
  getMyBookings,
  cancelBooking,
  getAvailableSlots,
} = require("../controllers/bookingController");

// Import protect and adminOnly from authMiddleware
const {
  protect,
  adminOnly,
  userOnly,
} = require("../middleware/authMiddleware");

// =====================================================
// CREATE BOOKING
// =====================================================

router.post(
  "/",
  protect,
  userOnly,
  createBooking
);


// =====================================================
// GET AVAILABLE SLOTS
// =====================================================

router.get(
  "/available-slots",
  getAvailableSlots
);


// =====================================================
// GET MY BOOKINGS (Handles /my and /my-bookings)
// =====================================================

router.get(
  "/my-bookings",
  protect,
  userOnly,
  getMyBookings
);

router.get(
  "/my",
  protect,
  userOnly,
  getMyBookings
);


// =====================================================
// GET ALL BOOKINGS - ADMIN
// =====================================================

router.get(
  "/all",
  protect,
  adminOnly,
  getAllBookings
);


// =====================================================
// CANCEL BOOKING
// =====================================================

router.put(
  "/cancel/:id",
  protect,
  cancelBooking
);


module.exports = router;