const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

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
  (req, res, next) => {
    upload.single("profilePicture")(req, res, (error) => {
      if (error) {
        return res
          .status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400)
          .json({ success: false, message: error.message });
      }

      return next();
    });
  },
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