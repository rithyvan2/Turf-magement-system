const mongoose = require("mongoose");

const User = require("../models/User");
const Turf = require("../models/Turf");
const Booking = require("../models/Booking");
const {
  checkAndUpdateCompletedBooking,
  updateCompletedBookings,
} = require("../utils/bookingStatus");
// =====================================================
// ADMIN DASHBOARD - ADVANCED STATISTICS
// =====================================================

const dashboardStats = async (req, res) => {
  try {
    await updateCompletedBookings();
    // =====================================================
    // BASIC COUNTS
    // =====================================================

    const [
      totalUsers,
      totalTurfs,
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      pendingBookings,
    ] = await Promise.all([
      User.countDocuments(),

      Turf.countDocuments(),

      Booking.countDocuments(),

      Booking.countDocuments({
        status: "Confirmed",
      }),

      Booking.countDocuments({
        status: "Cancelled",
      }),

      Booking.countDocuments({
        status: "Pending",
      }),
    ]);

    // =====================================================
    // TOTAL REVENUE
    // Only confirmed bookings are counted
    // =====================================================

    const revenueResult = await Booking.aggregate([
      {
        $match: {
          status: "Confirmed",
        },
      },

      {
        $group: {
          _id: null,

          total: {
            $sum: {
              $ifNull: ["$totalAmount", 0],
            },
          },
        },
      },
    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].total
        : 0;

    // =====================================================
    // TODAY'S DATE
    // =====================================================

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      today.getDate()
    ).padStart(2, "0");

    const todayString =
      `${year}-${month}-${day}`;

    // =====================================================
    // TODAY'S BOOKINGS
    // =====================================================

    const todayBookings =
      await Booking.countDocuments({
        bookingDate: todayString,
      });

    // =====================================================
    // TODAY'S CONFIRMED BOOKINGS
    // =====================================================

    const todayConfirmedBookings =
      await Booking.countDocuments({
        bookingDate: todayString,

        status: "Confirmed",
      });

    // =====================================================
    // TODAY'S REVENUE
    // =====================================================

    const todayRevenueResult =
      await Booking.aggregate([
        {
          $match: {
            bookingDate: todayString,

            status: "Confirmed",
          },
        },

        {
          $group: {
            _id: null,

            total: {
              $sum: {
                $ifNull: [
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]);

    const todayRevenue =
      todayRevenueResult.length > 0
        ? todayRevenueResult[0].total
        : 0;

    // =====================================================
    // MOST BOOKED TURFS
    //
    // IMPORTANT:
    // We first group bookings by turf.
    // Then manually fetch Turf documents.
    //
    // This avoids $lookup collection-name problems.
    // =====================================================

    const popularTurfStats =
      await Booking.aggregate([
        {
          $match: {
            status: {
              $ne: "Cancelled",
            },
          },
        },

        {
          $group: {
            _id: "$turf",

            bookingCount: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            bookingCount: -1,
          },
        },

        {
          $limit: 5,
        },
      ]);

    // =====================================================
    // FETCH TURF DETAILS
    // =====================================================

    const turfIds = popularTurfStats
      .map((item) => item._id)
      .filter(Boolean);

    const turfDocuments =
      await Turf.find({
        _id: {
          $in: turfIds,
        },
      }).select(
        "name sport location image imageUrl price description isAvailable"
      );

    // =====================================================
    // COMBINE BOOKING COUNT + TURF DETAILS
    // =====================================================

    const popularTurfs =
      popularTurfStats.map((item) => {
        const turf = turfDocuments.find(
          (t) =>
            String(t._id) ===
            String(item._id)
        );

        return {
          _id: item._id,

          bookingCount:
            item.bookingCount,

          name:
            turf?.name ||
            "Unknown Turf",

          sport:
            turf?.sport ||
            "Sport not specified",

          location:
            turf?.location ||
            "Location unavailable",

          image:
            turf?.image ||
            "",

          imageUrl:
            turf?.imageUrl ||
            "",

          price:
            turf?.price ||
            0,

          description:
            turf?.description ||
            "",

          isAvailable:
            turf?.isAvailable ?? true,
        };
      });

    // =====================================================
    // RECENT BOOKINGS
    // =====================================================

    const recentBookings =
      await Booking.find({})
        .populate({
          path: "user",

          model: "User",

          select:
            "name email phone",
        })

        .populate({
          path: "turf",

          model: "Turf",

          select:
            "name sport location price image imageUrl",
        })

        .sort({
          createdAt: -1,
        })

        .limit(8)
        .lean();

    // =====================================================
    // MONTHLY BOOKING STATISTICS
    // =====================================================

    const monthlyBookings =
      await Booking.aggregate([
        {
          $match: {
            status: {
              $ne: "Cancelled",
            },
          },
        },

        {
          $group: {
            _id: {
              year: {
                $year: "$createdAt",
              },

              month: {
                $month: "$createdAt",
              },
            },

            bookings: {
              $sum: 1,
            },

            revenue: {
              $sum: {
                $ifNull: [
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },

        {
          $sort: {
            "_id.year": -1,

            "_id.month": -1,
          },
        },

        {
          $limit: 12,
        },

        {
          $sort: {
            "_id.year": 1,

            "_id.month": 1,
          },
        },
      ]);

    // =====================================================
    // FINAL RESPONSE
    // =====================================================

    return res.status(200).json({
      success: true,

      stats: {
        totalUsers,

        totalTurfs,

        totalBookings,

        confirmedBookings,

        cancelledBookings,

        pendingBookings,

        totalRevenue,

        todayBookings,

        todayConfirmedBookings,

        todayRevenue,
      },

      popularTurfs,

      recentBookings,

      monthlyBookings,
    });

  } catch (error) {
    console.error(
      "❌ Advanced Dashboard Stats Error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Unable to load advanced dashboard statistics",

      error: error.message,
    });
  }
};


// =====================================================
// ADMIN - GET ALL BOOKINGS
// =====================================================

const getAllBookings = async (req, res) => {
  try {
    await updateCompletedBookings();

    const bookings =
      await Booking.find({})
        .populate({
          path: "turf",

          model: "Turf",

          select:
            "name location sport price image imageUrl description isAvailable",
        })

        .populate({
          path: "user",

          model: "User",

          select:
            "name email phone",
        })

        .sort({
          createdAt: -1,
        })

        .lean();

    return res.status(200).json({
      success: true,

      count: bookings.length,

      bookings,
    });

  } catch (error) {
    console.error(
      "❌ Get All Bookings Error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Unable to fetch bookings",

      error: error.message,
    });
  }
};


// =====================================================
// ADMIN - GET SINGLE BOOKING
// =====================================================

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    // =====================================================
    // VALIDATE ID
    // =====================================================

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Invalid Booking ID",
      });
    }

    // =====================================================
    // FIND BOOKING
    // =====================================================

    const booking =
      await Booking.findById(id)

        .populate({
          path: "turf",

          model: "Turf",

          select:
            "name location sport price image imageUrl description isAvailable",
        })

        .populate({
          path: "user",

          model: "User",

          select:
            "name email phone",
        })

        .lean();

    // =====================================================
    // NOT FOUND
    // =====================================================

    if (!booking) {
      return res.status(404).json({
        success: false,

        message:
          "Booking not found",
      });
    }

    // =====================================================
    // RESPONSE
    // =====================================================

    return res.status(200).json({
      success: true,

      booking,
    });

  } catch (error) {
    console.error(
      "❌ Get Booking By ID Error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Unable to fetch booking",

      error: error.message,
    });
  }
};


// =====================================================
// ADMIN - CANCEL BOOKING
// =====================================================

const adminCancelBooking = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    // =====================================================
    // VALIDATE ID
    // =====================================================

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Invalid Booking ID",
      });
    }

    // =====================================================
    // FIND BOOKING
    // =====================================================

    const booking =
      await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,

        message:
          "Booking not found",
      });
    }

    // =====================================================
    // CHECK ALREADY CANCELLED
    // =====================================================

    if (
      String(booking.status)
        .toLowerCase() ===
      "cancelled"
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Booking is already cancelled",
      });
    }

    await checkAndUpdateCompletedBooking(booking);

    if (booking.status === "Completed") {
      return res.status(400).json({
        success: false,

        message:
          "Completed bookings cannot be cancelled",
      });
    }

    // =====================================================
    // CANCEL BOOKING
    // =====================================================

    booking.status = "Cancelled";

    await booking.save();

    // =====================================================
    // RELEASE SLOTS THROUGH SOCKET.IO
    // =====================================================

    const io =
      req.app.get("io");

    if (
      io &&
      booking.turf
    ) {
      io.to(
        `turf_${booking.turf.toString()}`
      ).emit(
        "slotReleased",
        {
          turfId:
            booking.turf.toString(),

          bookingDate:
            booking.bookingDate,

          releasedSlots:
            booking.timeSlots || [],
        }
      );
    }

    // =====================================================
    // GET UPDATED BOOKING
    // =====================================================

    const updatedBooking =
      await Booking.findById(id)

        .populate({
          path: "turf",

          model: "Turf",

          select:
            "name location sport price image imageUrl description isAvailable",
        })

        .populate({
          path: "user",

          model: "User",

          select:
            "name email phone",
        })

        .lean();

    // =====================================================
    // RESPONSE
    // =====================================================

    return res.status(200).json({
      success: true,

      message:
        "Booking cancelled successfully by admin",

      booking:
        updatedBooking,
    });

  } catch (error) {
    console.error(
      "❌ Admin Cancel Booking Error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Unable to cancel booking",

      error: error.message,
    });
  }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
  dashboardStats,

  getAllBookings,

  getBookingById,

  adminCancelBooking,
};