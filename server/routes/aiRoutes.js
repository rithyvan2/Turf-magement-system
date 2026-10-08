const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const Turf = require("../models/Turf");
const Booking = require("../models/Booking");
const generateTimeSlots = require("../utils/slotGenerator");

// ======================================================
// GEMINI CONFIGURATION
// ======================================================

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// ======================================================
// HELPER - ESCAPE REGEX
// ======================================================

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ======================================================
// SEARCH TURFS
// ======================================================

async function searchTurfs(message, limit = 20) {
  const text = String(message || "").toLowerCase().trim();

  const filter = {};

  // ----------------------------------------------------
  // SPORT DETECTION
  // ----------------------------------------------------

  const sports = [
    "football",
    "cricket",
    "badminton",
    "volleyball",
    "basketball",
    "tennis",
  ];

  const detectedSport = sports.find((sport) =>
    new RegExp(`\\b${escapeRegex(sport)}\\b`, "i").test(text)
  );

  if (detectedSport) {
    filter.sport = {
      $regex: `^${escapeRegex(detectedSport)}$`,
      $options: "i",
    };
  }

  // ----------------------------------------------------
  // BUDGET DETECTION
  // ----------------------------------------------------

  let maxPrice = null;

  const underMatch = text.match(
    /(?:under|below|less than|within|upto|up to)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/
  );

  if (underMatch) {
    maxPrice = Number(underMatch[1].replace(/,/g, ""));
  }

  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    filter.price = {
      $lte: maxPrice,
    };
  }

  // ----------------------------------------------------
  // LOCATION DETECTION
  // ----------------------------------------------------

  const locationWords = [
    "erode",
    "coimbatore",
    "salem",
    "chennai",
    "madurai",
    "tiruppur",
    "trichy",
    "trichy",
    "karur",
  ];

  const detectedLocation = locationWords.find((location) =>
    text.includes(location)
  );

  if (detectedLocation) {
    filter.$or = [
      {
        location: {
          $regex: escapeRegex(detectedLocation),
          $options: "i",
        },
      },
      {
        city: {
          $regex: escapeRegex(detectedLocation),
          $options: "i",
        },
      },
      {
        state: {
          $regex: escapeRegex(detectedLocation),
          $options: "i",
        },
      },
      {
        address: {
          $regex: escapeRegex(detectedLocation),
          $options: "i",
        },
      },
    ];
  }

  // ----------------------------------------------------
  // TURF NAME DETECTION
  // ----------------------------------------------------
  // This is important for:
  //
  // "Book OMG Turf"
  // "Book me OMG Turf"
  // "Reserve OMG Turf"
  //
  // ----------------------------------------------------

  const allTurfsForNameSearch = await Turf.find({})
    .select("_id name")
    .lean();

  const nameMatch = allTurfsForNameSearch
    .filter((turf) => {
      if (!turf.name) return false;

      return text.includes(turf.name.toLowerCase());
    })
    .sort((a, b) => {
      return b.name.length - a.name.length;
    })[0];

  if (nameMatch) {
    filter._id = nameMatch._id;

    // If a turf name was found, remove location $or
    // if it conflicts with the exact turf search.
    delete filter.$or;
  }

  // ----------------------------------------------------
  // SEARCH DATABASE
  // ----------------------------------------------------

  let turfQuery = Turf.find(filter).sort({ createdAt: -1 });

  if (limit !== null) {
    turfQuery = turfQuery.limit(limit);
  }

  let turfs = await turfQuery.lean();

  return turfs;
}

function getSlotStartHour(slot) {
  const match = slot.match(/^(\d{1,2}):\d{2}\s*(AM|PM)?/i);

  if (!match) {
    return null;
  }

  let hour = Number(match[1]);
  const meridiem = match[2]?.toUpperCase();

  if (meridiem) {
    if (hour < 1 || hour > 12) {
      return null;
    }

    hour %= 12;

    if (meridiem === "PM") {
      hour += 12;
    }
  }

  return hour;
}

function getRequestedHour(message) {
  const text = String(message || "");
  const meridiemMatch = text.match(
    /\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b/i
  );

  if (meridiemMatch) {
    let hour = Number(meridiemMatch[1]);
    const meridiem = meridiemMatch[3].replace(/\./g, "").toUpperCase();

    if (hour < 1 || hour > 12) {
      return null;
    }

    hour %= 12;

    if (meridiem === "PM") {
      hour += 12;
    }

    return hour;
  }

  const twentyFourHourMatch =
    text.match(/\b(?:at|by|from)\s+(\d{1,2})(?::(\d{2}))?\b/i) ||
    text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);

  if (!twentyFourHourMatch) {
    return null;
  }

  const hour = Number(twentyFourHourMatch[1] || twentyFourHourMatch[3]);
  const minutes = Number(twentyFourHourMatch[2] || twentyFourHourMatch[4] || 0);

  return hour >= 0 && hour <= 23 && minutes >= 0 && minutes <= 59
    ? hour
    : null;
}

function getRequestedBookingDate(message, defaultDate) {
  const text = String(message || "");
  const explicitDate = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);

  if (explicitDate) {
    return explicitDate[1];
  }

  const date = new Date(`${defaultDate}T00:00:00`);

  if (/\btomorrow\b/i.test(text)) {
    date.setDate(date.getDate() + 1);
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isValidBookingDate(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateString
  );
}

// ======================================================
// TURF AVAILABILITY
// ======================================================

async function getTurfAvailability(turfId, bookingDate) {
  const turf = await Turf.findById(turfId).lean();

  if (!turf) {
    throw new Error("Turf not found");
  }

  const allSlots = generateTimeSlots();

  // ----------------------------------------------------
  // TURF DISABLED
  // ----------------------------------------------------

  if (turf.isAvailable !== true) {
    return {
      turf,
      bookingDate,
      allSlots,
      bookedSlots: allSlots,
      availableSlots: [],
      isAvailable: false,
    };
  }

  // ----------------------------------------------------
  // FIND BOOKINGS
  // ----------------------------------------------------

  const bookings = await Booking.find({
    turf: turfId,
    bookingDate,
    status: {
      $ne: "Cancelled",
    },
  })
    .select("timeSlots status")
    .lean();

  const bookedSlots = [];

  bookings.forEach((booking) => {
    if (Array.isArray(booking.timeSlots)) {
      booking.timeSlots.forEach((slot) => {
        if (!bookedSlots.includes(slot)) {
          bookedSlots.push(slot);
        }
      });
    }
  });

  const availableSlots = allSlots.filter(
    (slot) => !bookedSlots.includes(slot)
  );

  return {
    turf,
    bookingDate,
    allSlots,
    bookedSlots,
    availableSlots,
    isAvailable: true,
  };
}

// ======================================================
// CHAT WITH GEMINI
// ======================================================

router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const userMessage = String(message).trim();

    // --------------------------------------------------
    // DETECT TURF SEARCH
    // --------------------------------------------------

    const searchIntent =
      /\b(find|search|show|looking for|recommend|list|available turfs?|courts?|grounds?)\b/i.test(
        userMessage
      );

    if (searchIntent) {
      const turfs = await searchTurfs(userMessage);

      return res.json({
        success: true,
        type: "turf_search",
        message:
          turfs.length > 0
            ? `I found ${turfs.length} matching turf(s).`
            : "I couldn't find any matching turfs.",
        turfs,
      });
    }

    // --------------------------------------------------
    // GEMINI NORMAL CHAT
    // --------------------------------------------------

    const response = await ai.interactions.create({
      model: "gemini-3.8-flash",

      input: userMessage,

      system_instruction: `
You are the AI assistant for a Turf Management System called TurfKart.

You help users with:
- Finding turfs
- Understanding the booking process
- Explaining features
- Explaining sports and turf information
- General questions about the TurfKart application

IMPORTANT:
- Do not invent turf names.
- Do not invent turf prices.
- Do not invent turf availability.
- Do not claim that a booking was completed.
- Real turf searches are handled by the backend.
- Real availability is handled by the backend.
- Keep answers short, friendly and useful.

If the user wants to find a real turf, the application backend should handle the turf search.
If the user wants to check real availability, the application backend should handle availability.
`,

      generation_config: {
        thinking_level: "low",
      },
    });

    const output =
      response?.output_text ||
      response?.text ||
      "Sorry, I couldn't generate a response.";

    return res.json({
      success: true,
      type: "chat",
      message: output,
    });
  } catch (error) {
    console.error("AI CHAT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "AI assistant is temporarily unavailable.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
});

// ======================================================
// SEARCH TURFS API
// ======================================================

router.post("/search-turfs", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: "Search message is required",
      });
    }

    const turfs = await searchTurfs(message);

    return res.json({
      success: true,
      type: "turf_search",
      message:
        turfs.length > 0
          ? `I found ${turfs.length} matching turf(s).`
          : "I couldn't find any matching turfs.",
      turfs,
    });
  } catch (error) {
    console.error("TURF SEARCH ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to search turfs.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
});

// ======================================================
// SEARCH TURFS BY AVAILABILITY
// ======================================================

router.post("/search-availability", async (req, res) => {
  try {
    const { message, bookingDate } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: "Search message is required",
      });
    }

    if (!isValidBookingDate(String(bookingDate || ""))) {
      return res.status(400).json({
        success: false,
        message: "bookingDate must be a valid YYYY-MM-DD date",
      });
    }

    const requestedDate = getRequestedBookingDate(message, bookingDate);

    if (!isValidBookingDate(requestedDate)) {
      return res.status(400).json({
        success: false,
        message: "The requested date must be a valid YYYY-MM-DD date",
      });
    }

    const requestedHour = getRequestedHour(message);
    const candidates = await searchTurfs(message, null);
    const availableTurfs = candidates.filter(
      (turf) => turf.isAvailable === true
    );
    const bookings = availableTurfs.length
      ? await Booking.find({
          turf: { $in: availableTurfs.map((turf) => turf._id) },
          bookingDate: requestedDate,
          status: { $ne: "Cancelled" },
        })
          .select("turf timeSlots")
          .lean()
      : [];
    const bookedSlotsByTurf = new Map();

    bookings.forEach((booking) => {
      const turfId = String(booking.turf);
      const bookedSlots = bookedSlotsByTurf.get(turfId) || new Set();

      (booking.timeSlots || []).forEach((slot) => bookedSlots.add(slot));
      bookedSlotsByTurf.set(turfId, bookedSlots);
    });

    const allSlots = generateTimeSlots();
    const availableResults = availableTurfs
      .map((turf) => {
        const bookedSlots = bookedSlotsByTurf.get(String(turf._id)) || new Set();
        const availableSlots = allSlots.filter(
          (slot) => !bookedSlots.has(slot)
        );
        const requestedSlot =
          requestedHour === null
            ? null
            : availableSlots.find(
                (slot) => getSlotStartHour(slot) === requestedHour
              );

        return {
          ...turf,
          bookingDate: requestedDate,
          availableSlots,
          requestedSlot,
        };
      })
      .filter((turf) =>
        requestedHour === null
          ? turf.availableSlots.length > 0
          : Boolean(turf.requestedSlot)
      );

    const requestedSlot = availableResults[0]?.requestedSlot;
    const messageText =
      availableResults.length > 0
        ? requestedHour === null
          ? `I found ${availableResults.length} turf(s) with available slots on ${requestedDate}.`
          : `I found ${availableResults.length} turf(s) available at ${requestedSlot} on ${requestedDate}.`
        : requestedHour === null
          ? `I couldn't find any available turfs on ${requestedDate}.`
          : `I couldn't find any turfs available at the requested time on ${requestedDate}.`;

    return res.json({
      success: true,
      type: "availability_search",
      message: messageText,
      bookingDate: requestedDate,
      requestedHour,
      turfs: availableResults,
    });
  } catch (error) {
    console.error("TURF AVAILABILITY SEARCH ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to search turf availability.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
});

// ======================================================
// AVAILABILITY API
// ======================================================

router.post("/availability", async (req, res) => {
  try {
    const { turfId, bookingDate } = req.body;

    if (!turfId) {
      return res.status(400).json({
        success: false,
        message: "turfId is required",
      });
    }

    if (!bookingDate) {
      return res.status(400).json({
        success: false,
        message: "bookingDate is required",
      });
    }

    // --------------------------------------------------
    // DATE VALIDATION
    // --------------------------------------------------

    if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "bookingDate must be in YYYY-MM-DD format",
      });
    }

    const availability = await getTurfAvailability(
      turfId,
      bookingDate
    );

    return res.json({
      success: true,
      ...availability,
    });
  } catch (error) {
    console.error("AVAILABILITY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check turf availability.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
});

// ======================================================
// EXPORT
// ======================================================

module.exports = router;