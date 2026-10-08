const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Turf = require("../models/Turf");
const generateTimeSlots = require("../utils/slotGenerator");
const {
  checkAndUpdateCompletedBooking: checkAndUpdateCompletedBookings,
} = require("../utils/bookingStatus");

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Fixed booking fee
const BOOKING_CHARGE = 100;

// =====================================================
// CREATE BOOKING
// =====================================================

const createBooking = async (req, res) => {
  try {
    const { turfId, bookingDate, timeSlots } = req.body;

    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (
      !turfId ||
      !bookingDate ||
      !Array.isArray(timeSlots) ||
      timeSlots.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please select booking date and at least one time slot",
      });
    }

    if (!DATE_PATTERN.test(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "Booking date must use YYYY-MM-DD format",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(turfId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Turf ID",
      });
    }

    // -------------------------------------------------
    // FIND TURF
    // -------------------------------------------------

    const turf = await Turf.findById(turfId);

    if (!turf) {
      return res.status(404).json({
        success: false,
        message: "Turf not found",
      });
    }

    // -------------------------------------------------
    // CHECK TURF AVAILABILITY
    // -------------------------------------------------

    if (turf.isAvailable !== true) {
      return res.status(400).json({
        success: false,
        message: "This turf is currently unavailable",
        isAvailable: false,
      });
    }

    // -------------------------------------------------
    // VALIDATE SLOTS
    // -------------------------------------------------

    const allSlots = generateTimeSlots();

    const selectedSlots = [
      ...new Set(
        timeSlots
          .filter((slot) => typeof slot === "string")
          .map((slot) => slot.trim())
      ),
    ];

    if (selectedSlots.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one valid time slot",
      });
    }

    const invalidSlots = selectedSlots.filter(
      (slot) => !allSlots.includes(slot)
    );

    if (invalidSlots.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid slot(s): ${invalidSlots.join(", ")}`,
      });
    }

    // -------------------------------------------------
    // CHECK EXISTING BOOKINGS
    // -------------------------------------------------

    const existingBookings = await Booking.find({
      turf: turfId,
      bookingDate,
      status: {
        $ne: "Cancelled",
      },
    });

    const bookedSlots = existingBookings.flatMap((booking) =>
      Array.isArray(booking.timeSlots)
        ? booking.timeSlots
        : []
    );

    const alreadyBooked = selectedSlots.filter((slot) =>
      bookedSlots.includes(slot)
    );

    if (alreadyBooked.length > 0) {
      return res.status(409).json({
        success: false,
        message: `Already booked slot(s): ${alreadyBooked.join(", ")}`,
      });
    }

    // -------------------------------------------------
    // CALCULATE PRICE
    // -------------------------------------------------

    const hours = selectedSlots.length;

    const pricePerHour = Number(turf.price);

    if (!Number.isFinite(pricePerHour) || pricePerHour <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid turf price",
      });
    }

    const turfAmount = pricePerHour * hours;

    const totalAmount = turfAmount + BOOKING_CHARGE;

    // -------------------------------------------------
    // CREATE BOOKING
    // -------------------------------------------------

    const booking = await Booking.create({
      user: req.user.id,
      turf: turfId,
      bookingDate,
      timeSlots: selectedSlots,
      hours,
      totalAmount,
      status: "Confirmed",
    });

    // -------------------------------------------------
    // SOCKET.IO - SLOT BOOKED
    // -------------------------------------------------

    const io = req.app.get("io");

    if (io) {
      io.to(`turf_${turfId}`).emit("slotBooked", {
        turfId: turfId.toString(),
        bookingDate,
        bookedSlots: selectedSlots,
      });
    }

    // -------------------------------------------------
    // RESPONSE
    // -------------------------------------------------

    const populatedBooking = await Booking.findById(booking._id)
      .populate("turf")
      .populate("user", "name email phone");

    return res.status(201).json({
      success: true,
      message: "Booking Successful",
      booking: populatedBooking,
    });
  } catch (error) {
    console.error("❌ Create Booking Error:", error);

    // MongoDB duplicate key
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "One or more requested slots are no longer available",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Booking Failed",
      error: error.message,
    });
  }
};

// =====================================================
// GET AVAILABLE SLOTS
// =====================================================

const getAvailableSlots = async (req, res) => {
  try {
    const { turfId, bookingDate } = req.query;

    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (!turfId || !bookingDate) {
      return res.status(400).json({
        success: false,
        message: "Turf ID and Booking Date are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(turfId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Turf ID",
      });
    }

    if (!DATE_PATTERN.test(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "Booking date must use YYYY-MM-DD format",
      });
    }

    // -------------------------------------------------
    // FIND TURF
    // -------------------------------------------------

    const turf = await Turf.findById(turfId);

    if (!turf) {
      return res.status(404).json({
        success: false,
        message: "Turf not found",
      });
    }

    const allSlots = generateTimeSlots();

    // -------------------------------------------------
    // IMPORTANT:
    // IF ADMIN TURNED OFF TURF
    // -------------------------------------------------

    if (turf.isAvailable !== true) {
      return res.status(200).json({
        success: true,
        isAvailable: false,
        allSlots,
        bookedSlots: allSlots,
        availableSlots: [],
        message: "This turf is currently unavailable",
      });
    }

    // -------------------------------------------------
    // FIND BOOKINGS
    // -------------------------------------------------

    const bookings = await Booking.find({
      turf: turfId,
      bookingDate,
      status: {
        $ne: "Cancelled",
      },
    });

    const bookedSlots = bookings.flatMap((booking) =>
      Array.isArray(booking.timeSlots)
        ? booking.timeSlots
        : []
    );

    // -------------------------------------------------
    // AVAILABLE SLOTS
    // -------------------------------------------------

    const availableSlots = allSlots.filter(
      (slot) => !bookedSlots.includes(slot)
    );

    // -------------------------------------------------
    // RESPONSE
    // -------------------------------------------------

    return res.status(200).json({
      success: true,

      // 🔥 Important for frontend
      isAvailable: true,

      allSlots,
      bookedSlots,
      availableSlots,
    });
  } catch (error) {
    console.error("❌ Get Available Slots Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET ALL BOOKINGS - ADMIN
// =====================================================

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate(
        "turf",
        "name location sport price image isAvailable"
      )
      .populate("user", "name email phone")
      .sort({
        createdAt: -1,
      });

    // Check and update completed bookings
    const updatedBookings = await Promise.all(
      bookings.map(booking => checkAndUpdateCompletedBookings(booking))
    );

    return res.status(200).json({
      success: true,
      bookings: updatedBookings,
    });
  } catch (error) {
    console.error("❌ Get All Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET MY BOOKINGS
// =====================================================

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id,
    })
      .populate({
        path: "turf",
        model: "Turf",
      })
      .populate({
        path: "user",
        select: "name email phone",
      })
      .sort({
        createdAt: -1,
      });

    // Check and update completed bookings
    const updatedBookings = await Promise.all(
      bookings.map(booking => checkAndUpdateCompletedBookings(booking))
    );

    return res.status(200).json({
      success: true,
      bookings: updatedBookings,
    });
  } catch (error) {
    console.error("❌ Get My Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// CANCEL BOOKING
// =====================================================

const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    // -------------------------------------------------
    // VALIDATE BOOKING ID
    // -------------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Booking ID",
      });
    }

    // -------------------------------------------------
    // FIND USER BOOKING
    // -------------------------------------------------

    const booking = await Booking.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // -------------------------------------------------
    // CHECK ALREADY CANCELLED
    // -------------------------------------------------

    if (booking.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    // -------------------------------------------------
    // CANCEL
    // -------------------------------------------------

    booking.status = "Cancelled";

    await booking.save();

    // -------------------------------------------------
    // SOCKET.IO - RELEASE SLOTS
    // -------------------------------------------------

    const io = req.app.get("io");

    if (io) {
      io.to(`turf_${booking.turf.toString()}`).emit(
        "slotReleased",
        {
          turfId: booking.turf.toString(),
          bookingDate: booking.bookingDate,
          releasedSlots: booking.timeSlots,
        }
      );
    }

    // -------------------------------------------------
    // RESPONSE
    // -------------------------------------------------

    const updatedBooking = await Booking.findById(
      booking._id
    )
      .populate("turf")
      .populate("user", "name email phone");

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("❌ Cancel Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createBooking,
  getAllBookings,
  getMyBookings,
  cancelBooking,
  getAvailableSlots,
};