const mongoose = require("mongoose");

const turfSchema = new mongoose.Schema(
  {
    // =====================================================
    // BASIC TURF DETAILS
    // =====================================================

    name: {
      type: String,
      required: [true, "Turf name is required"],
      trim: true,
    },

    sport: {
      type: String,
      required: [true, "Sport is required"],
      enum: {
        values: [
          "Football",
          "Cricket",
          "Badminton",
          "Volleyball",
          "Basketball",
          "Tennis",
        ],
        message: "Invalid sport type",
      },
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    city: {
      type: String,
      default: "",
      trim: true,
    },

    state: {
      type: String,
      default: "",
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    image: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },

    // =====================================================
    // OWNER DETAILS
    // =====================================================

    ownerName: {
      type: String,
      required: [true, "Owner name is required"],
      trim: true,
    },

    ownerPhone: {
      type: String,
      required: [true, "Owner phone is required"],
      trim: true,
    },

    ownerEmail: {
      type: String,
      required: [true, "Owner email is required"],
      trim: true,
      lowercase: true,
    },

    // =====================================================
    // LOCATION / MAP
    // =====================================================

    googleMapLink: {
      type: String,
      default: "",
      trim: true,
    },

    latitude: {
      type: Number,
      default: null,
    },

    longitude: {
      type: Number,
      default: null,
    },

    // =====================================================
    // RATINGS & REVIEWS
    // =====================================================

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =====================================================
    // TIMINGS
    // =====================================================

    openingTime: {
      type: String,
      default: "06:00 AM",
      trim: true,
    },

    closingTime: {
      type: String,
      default: "11:00 PM",
      trim: true,
    },

    // =====================================================
    // TURF SIZE & CAPACITY
    // =====================================================

    turfSize: {
      type: String,
      default: "",
      trim: true,
    },

    maxPlayers: {
      type: Number,
      default: 10,
      min: [1, "Maximum players must be at least 1"],
    },

    // =====================================================
    // FACILITIES
    // =====================================================

    parking: {
      type: Boolean,
      default: false,
    },

    washroom: {
      type: Boolean,
      default: false,
    },

    drinkingWater: {
      type: Boolean,
      default: false,
    },

    floodLights: {
      type: Boolean,
      default: false,
    },

    changingRoom: {
      type: Boolean,
      default: false,
    },

    cafeteria: {
      type: Boolean,
      default: false,
    },

    wifi: {
      type: Boolean,
      default: false,
    },

    firstAid: {
      type: Boolean,
      default: false,
    },

    lockerRoom: {
      type: Boolean,
      default: false,
    },

    shower: {
      type: Boolean,
      default: false,
    },

    seatingArea: {
      type: Boolean,
      default: false,
    },

    // =====================================================
    // TURF STATUS
    // =====================================================

    isAvailable: {
      type: Boolean,
      default: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================================
// INDEXES
// =====================================================

// Useful for searching turfs by sport and location
turfSchema.index({
  sport: 1,
  city: 1,
});

// Useful for featured turf listings
turfSchema.index({
  isFeatured: 1,
  isAvailable: 1,
});

// Useful for rating-based sorting
turfSchema.index({
  rating: -1,
});

// =====================================================
// EXPORT MODEL
// =====================================================

module.exports = mongoose.model("Turf", turfSchema);