const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// ============================
// Public Routes
// ============================

// Register User
router.post("/register", registerUser);

// Login User
router.post("/login", loginUser);

// ============================
// Protected Routes
// ============================

// User Profile
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Profile Retrieved Successfully",
    user: req.user,
  });
});

router.get("/test", (req, res) => {
  res.json({
    message: "Auth Route Working",
  });
});

module.exports = router;