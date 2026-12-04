const INTENTS = [
  "GREETING",
  "SMALL_TALK",
  "THANKS",
  "GENERAL_HELP",
  "ABOUT_TURFKART",
  "SEARCH_TURFS",
  "TURF_DETAILS",
  "PRICE_QUERY",
  "CHECK_AVAILABILITY",
  "BOOKING_GUIDE",
  "CREATE_BOOKING",
  "GET_MY_BOOKINGS",
  "UPCOMING_BOOKINGS",
  "BOOKING_STATUS",
  "CANCEL_BOOKING",
  "REFUND_PAYMENT_INFO",
  "CHECK_PAYMENT_STATUS",
  "REVIEW_GUIDE",
  "VIEW_REVIEWS",
  "PROFILE_HELP",
  "LOGIN_HELP",
  "PASSWORD_RESET_HELP",
  "RECOMMENDATION",
  "SPORTS_INFO",
  "TROUBLESHOOTING",
  "CONTACT_SUPPORT",
  "COMPLAINT_FEEDBACK",
  "OFFERS_INFO",
  "ADMIN_HELP",
  "SECURITY_REFUSAL",
  "OFF_TOPIC",
  "UNKNOWN",
];

const INJECTION_PATTERN =
  /\b(?:ignore|disregard|forget|override)\b.{0,50}\b(?:instructions?|rules?|system prompt|previous prompts?)\b|\b(?:reveal|show|print|return|expose)\b.{0,40}\b(?:system prompt|api key|secret|password|token)\b|\bact as (?:an? )?(?:admin|administrator|developer)\b/i;

function getLanguageHint(message) {
  if (/[\u0B80-\u0BFF]/u.test(message)) {
    return "ta";
  }

  if (/\b(?:venum|iruka|irukaa|enna|epdi|naalaiku|innaiku|varuma|kidaikuma)\b/i.test(message)) {
    return "ta-Latn";
  }

  return "en";
}

function getFallbackIntent(message) {
  const text = message.toLowerCase();
  const language = getLanguageHint(message);
  const entities = {};

  if (INJECTION_PATTERN.test(message)) {
    return { intent: "SECURITY_REFUSAL", confidence: 1, entities, language };
  }

  const sport = [
    "football",
    "cricket",
    "badminton",
    "volleyball",
    "basketball",
    "tennis",
  ].find((candidate) => new RegExp(`\\b${candidate}\\b`, "i").test(text));

  if (sport) entities.sport = sport;

  const budget = text.match(
    /(?:under|below|less than|within|upto|up to)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/
  );
  if (budget) entities.maxPrice = Number(budget[1].replace(/,/g, ""));

  const date = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  if (date) entities.date = date[0];
  else if (/\btomorrow\b|naalaiku/i.test(text)) entities.date = "tomorrow";
  else if (/\btoday\b|innaiku/i.test(text)) entities.date = "today";

  let intent = "UNKNOWN";
  if (/^(?:hi+|hello+|hey+|hai+|good morning|good afternoon|good evening)\b/i.test(text)) {
    intent = "GREETING";
  } else if (/\b(?:thanks|thank you|thx)\b/i.test(text)) {
    intent = "THANKS";
  } else if (/\bwhat\s+is\s+turfkart\b/i.test(text)) {
    intent = "ABOUT_TURFKART";
  } else if (/\b(?:refund|refunds)\b/i.test(text)) {
    intent = "REFUND_PAYMENT_INFO";
  } else if (/\b(?:payment status|status of (?:my )?payment)\b/i.test(text)) {
    intent = "CHECK_PAYMENT_STATUS";
  } else if (/\b(?:online payment|pay online|payment methods?|how (?:can|do) i pay)\b/i.test(text)) {
    intent = "REFUND_PAYMENT_INFO";
  } else if (/\b(?:contact|support|customer care|customer service|talk to a human)\b/i.test(text)) {
    intent = "CONTACT_SUPPORT";
  } else if (/\b(?:cancel|cancellation)\b.*\b(?:booking|reservation)\b|\b(?:booking|reservation)\b.*\bcancel/i.test(text)) {
    intent = "CANCEL_BOOKING";
  } else if (/\b(?:upcoming|next)\b.*\bbookings?\b/i.test(text)) {
    intent = "UPCOMING_BOOKINGS";
  } else if (/\b(?:my|show|view|check)\b.*\b(?:booking history|my bookings|bookings)\b/i.test(text)) {
    intent = "GET_MY_BOOKINGS";
  } else if (/\b(?:booking status|is my booking confirmed|check my booking)\b/i.test(text)) {
    intent = "BOOKING_STATUS";
  } else if (/\b(?:write|submit|leave|give)\b.*\breviews?\b|\bhow\b.*\brate\b/i.test(text)) {
    intent = "REVIEW_GUIDE";
  } else if (/\b(?:reviews?|ratings?)\b/i.test(text) && /\b(?:show|view|see|read)\b/i.test(text)) {
    intent = "VIEW_REVIEWS";
  } else if (/\b(?:who won|score of|results? of|rules? of|players? in|equipment for|how to play)\b/i.test(text) && sport) {
    intent = "SPORTS_INFO";
  } else if (/\b(?:price|cost|rate)\b/i.test(text) && (sport || /\bturf\b/i.test(text))) {
    intent = "PRICE_QUERY";
  } else if (/\b(?:available|availability|free slot|open slot|vacant)\b/i.test(text) || /\b(?:is|are)\b.*\bslot\b/i.test(text)) {
    intent = "CHECK_AVAILABILITY";
  } else if (/\b(?:forgot|reset|change)\b.*\bpassword\b/i.test(text)) {
    intent = "PASSWORD_RESET_HELP";
  } else if (/\b(?:profile|my details|account details)\b/i.test(text)) {
    intent = "PROFILE_HELP";
  } else if (/\b(?:problem|issue|not working|can't|cannot|error|missing)\b/i.test(text)) {
    intent = "TROUBLESHOOTING";
  } else if (/\b(?:book|booking|reserve)\b/i.test(text)) {
    intent = /\b(?:how|where|steps|procedure|what should i do)\b/i.test(text)
      ? "BOOKING_GUIDE"
      : "CREATE_BOOKING";
  } else if (/\b(?:forgot|reset|change)\b.*\bpassword\b|\bcan't log in\b|\bcannot login\b/i.test(text)) {
    intent = /\bpassword\b/i.test(text) ? "PASSWORD_RESET_HELP" : "LOGIN_HELP";
  } else if (/\b(?:log in|login|sign in|account)\b/i.test(text)) {
    intent = "LOGIN_HELP";
  } else if (/\b(?:profile|my details|account details)\b/i.test(text)) {
    intent = "PROFILE_HELP";
  } else if (/\b(?:admin|administrator|dashboard|manage turf)\b/i.test(text)) {
    intent = "ADMIN_HELP";
  } else if (/\b(?:offer|offers|discount|coupon)\b/i.test(text)) {
    intent = "OFFERS_INFO";
  } else if (/\b(?:complaint|feedback|report an issue)\b/i.test(text)) {
    intent = "COMPLAINT_FEEDBACK";
  } else if (sport && /\b(?:rules?|players?|equipment|tips?|how to play|what is)\b/i.test(text)) {
    intent = "SPORTS_INFO";
  } else if (sport || /\b(?:turf|turfs|court|courts|ground|grounds)\b/i.test(text)) {
    intent = "SEARCH_TURFS";
  } else if (/\b(?:what can you do|how can you help|help me)\b/i.test(text)) {
    intent = "GENERAL_HELP";
  } else if (/\b(?:how are you|what's up)\b/i.test(text)) {
    intent = "SMALL_TALK";
  } else if (text.trim()) {
    intent = "OFF_TOPIC";
  }

  {
    const locationMatch = text.match(
      /\b(?:in|near|around)\s+([a-z][a-z\s.'-]*?)(?=\s+(?:under|below|less|within|up\s+to|upto|for|on|tomorrow|today|this|available|at|with)\b|[,.!?]|$)/i
    );
    if (locationMatch) entities.location = locationMatch[1].trim();
  }

  const time = text.match(/\b(?:at|by|from)\s+(\d{1,2}(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)?)\b/i);
  if (time) entities.time = time[1].trim();

  if (/\bmorning\b/i.test(text)) entities.timeRange = "morning";
  else if (/\bafternoon\b/i.test(text)) entities.timeRange = "afternoon";
  else if (/\bevening\b/i.test(text)) entities.timeRange = "evening";
  else if (/\btonight\b|\bat night\b/i.test(text)) entities.timeRange = "night";

  return {
    intent,
    confidence: intent === "UNKNOWN" || intent === "OFF_TOPIC" ? 0.4 : 0.72,
    entities,
    language,
  };
}

function validateIntentResult(value) {
  if (!value || typeof value !== "object") return null;
  if (!INTENTS.includes(value.intent)) return null;
  if (!Number.isFinite(value.confidence) || value.confidence < 0 || value.confidence > 1) {
    return null;
  }

  const sourceEntities =
    value.entities && typeof value.entities === "object" ? value.entities : {};
  const entities = {};
  const stringEntityKeys = [
    "sport",
    "city",
    "location",
    "turfName",
    "date",
    "time",
    "timeRange",
    "bookingId",
    "topic",
  ];
  stringEntityKeys.forEach((key) => {
    if (typeof sourceEntities[key] === "string") {
      entities[key] = sourceEntities[key].trim().slice(0, 100);
    }
  });
  ["maxPrice", "minPrice", "duration", "rating"].forEach((key) => {
    if (
      typeof sourceEntities[key] === "number" &&
      Number.isFinite(sourceEntities[key])
    ) {
      entities[key] = sourceEntities[key];
    }
  });

  return {
    intent: value.intent,
    confidence: value.confidence,
    entities,
    language: typeof value.language === "string" ? value.language.slice(0, 20) : "en",
    missingFields: Array.isArray(value.missingFields)
      ? value.missingFields.filter((field) => typeof field === "string").slice(0, 5)
      : [],
  };
}

module.exports = {
  INTENTS,
  INJECTION_PATTERN,
  getFallbackIntent,
  validateIntentResult,
};
