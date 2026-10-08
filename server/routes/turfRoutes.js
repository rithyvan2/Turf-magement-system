const express = require("express");

const router = express.Router();


// =====================================
// Controllers
// =====================================

const {
  createTurf,
  getAllTurfs,
  getTurfById,
  updateTurf,
  deleteTurf,
  getFeaturedTurfs,
} = require("../controllers/turfController");


// =====================================
// Middleware
// =====================================

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const upload =
  require("../middleware/uploadMiddleware");


// =====================================
// DEBUG MIDDLEWARE
// =====================================

const debugPayload = (
  req,
  res,
  next
) => {

  console.log(
    "\n========== TURF PAYLOAD =========="
  );

  console.log(
    "Method:",
    req.method
  );

  console.log(
    "URL:",
    req.originalUrl
  );

  console.log(
    "Body:",
    req.body
  );

  console.log(
    "File:",
    req.file
      ? req.file.filename
      : "No file"
  );

  console.log(
    "==================================\n"
  );

  next();
};


// =====================================
// PUBLIC ROUTES
// =====================================


// GET ALL TURFS
router.get(
  "/",
  getAllTurfs
);


// GET FEATURED TURFS
router.get(
  "/featured",
  getFeaturedTurfs
);


// GET SINGLE TURF
router.get(
  "/:id",
  getTurfById
);


// =====================================
// ADMIN ROUTES
// =====================================


// CREATE TURF
router.post(
  "/",
  protect,
  adminOnly,
  upload.single("image"),
  debugPayload,
  createTurf
);


// UPDATE TURF
router.put(
  "/:id",
  protect,
  adminOnly,
  upload.single("image"),
  debugPayload,
  updateTurf
);


// DELETE TURF
router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteTurf
);


// =====================================
// EXPORT
// =====================================

module.exports = router;