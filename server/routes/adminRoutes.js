  const express = require("express");

  const router = express.Router();


  // =====================================================
  // ADMIN CONTROLLERS
  // =====================================================

  const {
    dashboardStats,
    getAllBookings,
    getBookingById,
    adminCancelBooking,
  } = require("../controllers/adminController");


  // =====================================================
  // AUTH MIDDLEWARE
  // =====================================================

  const {
    protect,
    adminOnly,
  } = require("../middleware/authMiddleware");


  // =====================================================
  // ADMIN DASHBOARD
  // =====================================================

  router.get(
    "/dashboard",
    protect,
    adminOnly,
    dashboardStats
  );


  // =====================================================
  // ADMIN - GET ALL BOOKINGS
  // =====================================================

  router.get(
    "/bookings",
    protect,
    adminOnly,
    getAllBookings
  );


  // =====================================================
  // ADMIN - GET SINGLE BOOKING
  // =====================================================

  router.get(
    "/bookings/:id",
    protect,
    adminOnly,
    getBookingById
  );


  // =====================================================
  // ADMIN - CANCEL BOOKING
  // =====================================================

  router.patch(
    "/bookings/:id/cancel",
    protect,
    adminOnly,
    adminCancelBooking
  );


  // =====================================================
  // EXPORT ROUTER
  // =====================================================

  module.exports = router;