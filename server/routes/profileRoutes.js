const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/profileController");

// =====================================
// Get My Profile
// =====================================
router.get(
  "/",
  protect,
  getProfile
);

// =====================================
// Update My Profile
// =====================================
router.put(
  "/",
  protect,
  updateProfile
);

// =====================================
// Change Password
// =====================================
router.put(
  "/password",
  protect,
  changePassword
);

module.exports = router;