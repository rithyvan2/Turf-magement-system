const express = require("express");
const router = express.Router();

const {
  createCaptcha,
  registerUser,
  verifyRegistration,
  loginUser,
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetPassword,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// ============================
// Public Routes
// ============================

// Register User
router.post("/register", registerUser);
router.post("/register/verify", verifyRegistration);

// Login User
router.get("/captcha", createCaptcha);
router.post("/login", loginUser);
router.post("/password/forgot", requestPasswordReset);
router.post("/password/verify", verifyPasswordResetOtp);
router.post("/password/reset", resetPassword);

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