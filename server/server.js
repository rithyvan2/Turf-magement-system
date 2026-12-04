
const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

// ======================================
// ENVIRONMENT CONFIGURATION
// ======================================
// Local: Loads .env from project root.
// Render: Uses environment variables configured in Render.
require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

// ======================================
// DATABASE
// ======================================
const connectDB = require("./config/db");

// ======================================
// ROUTES
// ======================================
const authRoutes = require("./routes/authRoutes");
const turfRoutes = require("./routes/turfRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const aiRoutes = require("./routes/aiRoutes");

// ======================================
// EXPRESS APP
// ======================================
const app = express();
const server = http.createServer(app);

// Trust proxy for hosting platforms such as Render.
app.set("trust proxy", 1);

// ======================================
// CORS CONFIGURATION
// ======================================
const allowedOrigins = (
  process.env.CLIENT_URLS ||
  process.env.CLIENT_URL ||
  ""
)
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

const isAllowedClientOrigin = (origin, callback) => {
  // Allow requests without Origin (health checks, server requests).
  if (!origin) {
    return callback(null, true);
  }

  let parsedOrigin;

  try {
    parsedOrigin = new URL(origin);
  } catch {
    return callback(new Error("Invalid request origin"));
  }

  const hostname = parsedOrigin.hostname;

  // Local development.
  const isLocalhost = [
    "localhost",
    "127.0.0.1",
    "::1",
    "[::1]",
  ].includes(hostname);

  // Private IPv4 addresses for local network development.
  const octets = hostname.split(".").map(Number);

  const isValidIPv4 =
    octets.length === 4 &&
    octets.every(
      (octet) =>
        Number.isInteger(octet) &&
        octet >= 0 &&
        octet <= 255
    );

  const isPrivateIPv4 =
    isValidIPv4 &&
    (
      octets[0] === 10 ||
      (
        octets[0] === 172 &&
        octets[1] >= 16 &&
        octets[1] <= 31
      ) ||
      (
        octets[0] === 192 &&
        octets[1] === 168
      )
    );

  const isLocalOrigin =
    parsedOrigin.protocol === "http:" &&
    parsedOrigin.port === "3000" &&
    (isLocalhost || isPrivateIPv4);

  // Exact production frontend URLs.
  const isProductionOrigin =
    allowedOrigins.includes(origin.replace(/\/$/, ""));

  if (isLocalOrigin || isProductionOrigin) {
    return callback(null, true);
  }

  console.warn("Blocked CORS origin:", origin);

  return callback(new Error("Origin not allowed by CORS"));
};

// ======================================
// CORS OPTIONS
// ======================================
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

// ======================================
// EXPRESS MIDDLEWARE
// ======================================
app.use(cors(corsOptions));

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ======================================
// STATIC UPLOADS
// ======================================
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// ======================================
// SOCKET.IO CONFIGURATION
// ======================================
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

app.set("io", io);

// ======================================
// SOCKET.IO EVENTS
// ======================================
io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  socket.on("joinTurf", (turfId) => {
    if (!turfId) return;

    const room = `turf_${turfId}`;

    socket.join(room);

    console.log(`Joined Turf Room: ${room}`);
  });

  socket.on("leaveTurf", (turfId) => {
    if (!turfId) return;

    const room = `turf_${turfId}`;

    socket.leave(room);

    console.log(`Left Turf Room: ${room}`);
  });

  socket.on("disconnect", (reason) => {
    console.log("User Disconnected:", socket.id);
    console.log("Reason:", reason);
  });
});

// ======================================
// API ROUTES
// ======================================
app.use("/api/auth", authRoutes);
app.use("/api/turfs", turfRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/ai", aiRoutes);

// ======================================
// API HOME
// ======================================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TurfKart API Running Successfully",
    version: "1.0.0",

    endpoints: {
      auth: "/api/auth",
      turfs: "/api/turfs",
      bookings: "/api/bookings",
      admin: "/api/admin",
      profile: "/api/profile",
      reviews: "/api/reviews",
      ai: "/api/ai",
      health: "/api/health",
    },
  });
});

// ======================================
// HEALTH CHECK
// ======================================
app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");

  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,

    message: databaseConnected
      ? "TurfKart Server is healthy"
      : "Database connection unavailable",

    database: {
      status: databaseConnected
        ? "Connected"
        : "Disconnected",

      name: mongoose.connection.name || null,

      host: mongoose.connection.host || null,
    },

    socket: "Socket.IO Enabled",

    aiAssistant: process.env.GEMINI_API_KEY
      ? "Configured"
      : "Not Configured",

    timestamp: new Date().toISOString(),
  });
});

// ======================================
// 404 HANDLER
// ======================================
app.use((req, res) => {
  res.status(404).json({
    success: false,

    message: `API Route Not Found: ${req.method} ${req.originalUrl}`,
  });
});

// ======================================
// GLOBAL ERROR HANDLER
// ======================================
app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  const statusCode = err.status || 500;

  res.status(statusCode).json({
    success: false,

    message:
      statusCode === 500
        ? "Internal Server Error"
        : err.message,
  });
});

// ======================================
// START SERVER
// ======================================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("=================================");
    console.log("STARTING TURFKART BACKEND");
    console.log("=================================");

    // Connect to MongoDB before starting server.
    await connectDB();

    server.listen(PORT, "0.0.0.0", () => {
      console.log("=================================");
      console.log("TURFKART SERVER STARTED");
      console.log("=================================");

      console.log(`Server listening on port ${PORT}`);
      console.log("API: /api");
      console.log("Health: /api/health");
      console.log("Uploads: /uploads");
      console.log("Reviews: /api/reviews");
      console.log("AI Assistant: /api/ai");
      console.log("Socket.IO: Enabled");

      console.log("Database:", require("mongoose").connection.name);
      console.log("=================================");
    });

  } catch (error) {
    console.error("=================================");
    console.error("TURFKART STARTUP FAILED");
    console.error("=================================");
    console.error(error.message);

    process.exit(1);
  }
};

startServer();
