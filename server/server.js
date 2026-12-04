const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

// ===========================
// DATABASE
// ===========================
const connectDB = require("./config/db");

// ===========================
// ROUTES
// ===========================
const authRoutes = require("./routes/authRoutes");
const turfRoutes = require("./routes/turfRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const aiRoutes = require("./routes/aiRoutes");

// ===========================
// APP
// ===========================
const app = express();
const server = http.createServer(app);

// ===========================
// CONNECT MONGODB
// ===========================
connectDB();

// ===========================
// CORS
// ===========================
const isAllowedClientOrigin = (origin, callback) => {
  if (!origin) {
    callback(null, true);
    return;
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    callback(new Error("Origin not allowed by CORS"));
    return;
  }

  const hostname = parsedOrigin.hostname;
  const isLocalhost =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1";
  const octets = hostname.split(".").map(Number);
  const isValidIPv4 =
    octets.length === 4 &&
    octets.every((octet) => Number.isInteger(octet) && octet >= 0 && octet <= 255);
  const isPrivateIPv4 =
    isValidIPv4 &&
    (octets[0] === 10 ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 192 && octets[1] === 168));
  const isAllowedOrigin =
    parsedOrigin.protocol === "http:" &&
    parsedOrigin.port === "3000" &&
    (isLocalhost || isPrivateIPv4);

  callback(null, isAllowedOrigin);
};

const corsOptions = {
  origin: isAllowedClientOrigin,
  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// ===========================
// BODY PARSER
// ===========================
app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

// ===========================
// STATIC UPLOADS
// ===========================
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// ===========================
// SOCKET.IO
// ===========================
const io = new Server(server, {
  cors: {
    origin: isAllowedClientOrigin,
    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
    ],
  },
});

// Make Socket.IO available inside controllers
app.set("io", io);

// ===========================
// SOCKET EVENTS
// ===========================
io.on("connection", (socket) => {
  console.log(
    "🟢 User Connected:",
    socket.id
  );

  // =========================================
  // JOIN TURF ROOM
  // =========================================
  socket.on("joinTurf", (turfId) => {
    if (!turfId) {
      return;
    }

    const room = `turf_${turfId}`;

    socket.join(room);

    console.log(
      `🏟 Joined Turf Room: ${room}`
    );
  });

  // =========================================
  // LEAVE TURF ROOM
  // =========================================
  socket.on("leaveTurf", (turfId) => {
    if (!turfId) {
      return;
    }

    const room = `turf_${turfId}`;

    socket.leave(room);

    console.log(
      `🚪 Left Turf Room: ${room}`
    );
  });

  // =========================================
  // DISCONNECT
  // =========================================
  socket.on("disconnect", (reason) => {
    console.log(
      `🔴 User Disconnected: ${socket.id}`
    );

    console.log(
      `Reason: ${reason}`
    );
  });
});

// =====================================================
// API ROUTES
// =====================================================

// Authentication
app.use(
  "/api/auth",
  authRoutes
);

// Turf Management
app.use(
  "/api/turfs",
  turfRoutes
);

// Booking Management
app.use(
  "/api/bookings",
  bookingRoutes
);

// Admin Management
app.use(
  "/api/admin",
  adminRoutes
);

// User Profile
app.use(
  "/api/profile",
  profileRoutes
);

// Reviews & Ratings
app.use(
  "/api/reviews",
  reviewRoutes
);

// AI Assistant
app.use(
  "/api/ai",
  aiRoutes
);

// =====================================================
// API HOME
// =====================================================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,

    message:
      "🚀 Turf Management API Running Successfully",

    version: "1.0.0",

    endpoints: {
      auth: "/api/auth",
      turfs: "/api/turfs",
      bookings: "/api/bookings",
      admin: "/api/admin",
      profile: "/api/profile",
      reviews: "/api/reviews",
      ai: "/api/ai",
    },
  });
});

// =====================================================
// HEALTH CHECK
// =====================================================
app.get(
  "/api/health",
  (req, res) => {
    res.status(200).json({
      success: true,

      message:
        "Turf Management Server is healthy",

      database: "MongoDB",

      socket: "Socket.IO",

      aiAssistant:
        process.env.GEMINI_API_KEY
          ? "Configured"
          : "Not Configured",

      timestamp:
        new Date().toISOString(),
    });
  }
);

// =====================================================
// 404 HANDLER
// =====================================================
// Important for Express 5
// =====================================================
app.use(
  (req, res) => {
    res.status(404).json({
      success: false,

      message:
        `API Route Not Found: ${req.method} ${req.originalUrl}`,
    });
  }
);

// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================
app.use(
  (err, req, res, next) => {
    console.error(
      "❌ Server Error:",
      err
    );

    const statusCode =
      err.status || 500;

    res.status(statusCode).json({
      success: false,

      message:
        err.message ||
        "Internal Server Error",
    });
  }
);

// =====================================================
// START SERVER
// =====================================================
const PORT =
  process.env.PORT || 5000;

server.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log("");
    console.log(
      "================================="
    );

    console.log(
      "🚀 TURF MANAGEMENT SERVER"
    );

    console.log(
      "================================="
    );

    console.log(
      `🌐 Server listening on 0.0.0.0:${PORT}`
    );

    console.log(
      `📡 API: http://<server-ip>:${PORT}/api`
    );

    console.log(
      `📁 Uploads: http://<server-ip>:${PORT}/uploads`
    );

    console.log(
      `⭐ Reviews: http://<server-ip>:${PORT}/api/reviews`
    );

    console.log(
      `🤖 AI Assistant: http://<server-ip>:${PORT}/api/ai`
    );

    console.log(
      "📡 Socket.IO: Enabled"
    );

    console.log(
      "================================="
    );

    console.log("");
  }
);