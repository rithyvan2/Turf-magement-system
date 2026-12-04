const jwt = require("jsonwebtoken");

// =====================================
// Protect Route Middleware
// =====================================
const protect = (req, res, next) => {
  try {
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      console.error("JWT_SECRET is not configured");
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured",
      });
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access Denied. No Token Provided",
      });
    }

    // Extract Token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing",
      });
    }

    // Verify Token
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;

    next();
  } catch (error) {
    console.error("JWT Verification Error:", error.message);

    return res.status(401).json({
      success: false,
      message: error.name === "TokenExpiredError"
        ? "Session expired. Please login again"
        : "Invalid session. Please login again",
    });
  }
};

// =====================================
// Admin Only Middleware
// =====================================
const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please authenticate first.",
    });
  }

  // Check role or isAdmin flag
  const isAdmin = req.user.role === "admin" || req.user.isAdmin === true;

  if (!isAdmin) {
    return res.status(403).json({
      success: false,
      message: "Access Denied. Admin privilege required.",
    });
  }

  next();
};

const userOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please authenticate first.",
    });
  }

  if (req.user.role === "admin" || req.user.isAdmin === true) {
    return res.status(403).json({
      success: false,
      message: "Administrators cannot create or view personal bookings.",
    });
  }

  next();
};

module.exports = {
  protect,
  adminOnly,
  userOnly,
  adminMiddleware: adminOnly, // Alias to avoid import name errors
};
