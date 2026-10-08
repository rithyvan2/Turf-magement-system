const Turf = require("../models/Turf");
const mongoose = require("mongoose");

// =====================================
// Helper - Convert FormData Boolean
// =====================================
const toBoolean = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  if (typeof value === "boolean") {
    return value;
  }

  return String(value).toLowerCase() === "true";
};

// =====================================
// Helper - Format Turf Response
// =====================================
const formatTurf = (turf) => {
  const data = turf.toObject ? turf.toObject() : turf._doc || turf;

  return {
    ...data,

    image: data.image
      ? data.image.startsWith("http")
        ? data.image
        : `http://localhost:5000/uploads/${data.image}`
      : "",

    rating: data.rating || 0,
    totalReviews: data.totalReviews || 0,

    ownerName: data.ownerName || "",
    ownerPhone: data.ownerPhone || "",
    ownerEmail: data.ownerEmail || "",

    address: data.address || "",
    city: data.city || "",
    state: data.state || "",
    pincode: data.pincode || "",

    googleMapLink: data.googleMapLink || "",

    openingTime: data.openingTime || "06:00 AM",
    closingTime: data.closingTime || "11:00 PM",

    turfSize: data.turfSize || "",
    maxPlayers: data.maxPlayers || 10,

    parking: Boolean(data.parking),
    washroom: Boolean(data.washroom),
    drinkingWater: Boolean(data.drinkingWater),
    floodLights: Boolean(data.floodLights),
    changingRoom: Boolean(data.changingRoom),
    cafeteria: Boolean(data.cafeteria),
    wifi: Boolean(data.wifi),
    firstAid: Boolean(data.firstAid),
    lockerRoom: Boolean(data.lockerRoom),
    shower: Boolean(data.shower),
    seatingArea: Boolean(data.seatingArea),

    isAvailable:
      data.isAvailable !== undefined
        ? Boolean(data.isAvailable)
        : true,

    isFeatured: Boolean(data.isFeatured),
    isVerified: Boolean(data.isVerified),
  };
};


// =====================================
// CREATE TURF
// =====================================
const createTurf = async (req, res) => {
  try {

    const {
      name,
      location,
      sport,
      price,
      description,

      ownerName,
      ownerPhone,
      ownerEmail,

      address,
      city,
      state,
      pincode,

      googleMapLink,
      latitude,
      longitude,

      openingTime,
      closingTime,

      turfSize,
      maxPlayers,

      parking,
      washroom,
      drinkingWater,
      floodLights,
      changingRoom,
      cafeteria,
      wifi,
      firstAid,
      lockerRoom,
      shower,
      seatingArea,

      isAvailable,
      isFeatured,
      isVerified,
    } = req.body;


    // =====================================
    // Required Fields
    // =====================================

    if (
      !name ||
      !location ||
      !sport ||
      price === undefined ||
      price === "" ||
      !ownerName ||
      !ownerPhone ||
      !ownerEmail
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please fill all required turf and owner fields",
      });
    }


    // =====================================
    // Create Turf
    // =====================================

    const turf = await Turf.create({

      name: name.trim(),

      location: location.trim(),

      sport,

      price: Number(price),

      description: description || "",


      // Owner
      ownerName: ownerName.trim(),

      ownerPhone: ownerPhone.trim(),

      ownerEmail: ownerEmail.trim().toLowerCase(),


      // Address
      address: address || "",

      city: city || "",

      state: state || "",

      pincode: pincode || "",


      // Map
      googleMapLink: googleMapLink || "",

      latitude:
        latitude !== undefined &&
        latitude !== ""
          ? Number(latitude)
          : null,

      longitude:
        longitude !== undefined &&
        longitude !== ""
          ? Number(longitude)
          : null,


      // Timing
      openingTime:
        openingTime || "06:00 AM",

      closingTime:
        closingTime || "11:00 PM",


      // Turf details
      turfSize: turfSize || "",

      maxPlayers:
        maxPlayers !== undefined &&
        maxPlayers !== ""
          ? Number(maxPlayers)
          : 10,


      // Facilities
      parking: toBoolean(parking),

      washroom: toBoolean(washroom),

      drinkingWater: toBoolean(drinkingWater),

      floodLights: toBoolean(floodLights),

      changingRoom: toBoolean(changingRoom),

      cafeteria: toBoolean(cafeteria),

      wifi: toBoolean(wifi),

      firstAid: toBoolean(firstAid),

      lockerRoom: toBoolean(lockerRoom),

      shower: toBoolean(shower),

      seatingArea: toBoolean(seatingArea),


      // Image
      image: req.file
        ? req.file.filename
        : "",


      // Rating
      rating: 0,

      totalReviews: 0,


      // Status
      isAvailable:
        isAvailable !== undefined
          ? toBoolean(isAvailable, true)
          : true,

      isFeatured:
        isFeatured !== undefined
          ? toBoolean(isFeatured)
          : false,

      isVerified:
        isVerified !== undefined
          ? toBoolean(isVerified)
          : false,
    });


    return res.status(201).json({

      success: true,

      message:
        "Turf Added Successfully",

      turf: formatTurf(turf),
    });


  } catch (error) {

    console.error(
      "❌ Create Turf Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to create turf",
    });
  }
};


// =====================================
// GET ALL TURFS
// =====================================
const getAllTurfs = async (req, res) => {
  try {

    const {
      search,
      sport,
      minPrice,
      maxPrice,
      isAvailable,
    } = req.query;


    let filter = {};


    // =====================================
    // Search Name + Location + City
    // =====================================

    if (search) {

      filter.$or = [

        {
          name: {
            $regex: search,
            $options: "i",
          },
        },

        {
          location: {
            $regex: search,
            $options: "i",
          },
        },

        {
          city: {
            $regex: search,
            $options: "i",
          },
        },

      ];
    }


    // =====================================
    // Sport Filter
    // =====================================

    if (sport) {
      filter.sport = sport;
    }


    // =====================================
    // Price Filter
    // =====================================

    if (
      minPrice !== undefined ||
      maxPrice !== undefined
    ) {

      filter.price = {};

      if (
        minPrice !== undefined &&
        minPrice !== ""
      ) {
        filter.price.$gte =
          Number(minPrice);
      }

      if (
        maxPrice !== undefined &&
        maxPrice !== ""
      ) {
        filter.price.$lte =
          Number(maxPrice);
      }
    }


    // =====================================
    // Availability Filter
    // =====================================

    if (isAvailable !== undefined) {

      filter.isAvailable =
        toBoolean(isAvailable);
    }


    console.log(
      "========== GET ALL TURFS =========="
    );

    console.log(
      "Filter:",
      JSON.stringify(filter, null, 2)
    );


    const totalTurfs =
      await Turf.countDocuments();


    const availableTurfs =
      await Turf.countDocuments({
        isAvailable: true,
      });


    const turfs =
      await Turf.find(filter)
        .sort({
          createdAt: -1,
        });


    console.log(
      "Total Documents:",
      totalTurfs
    );

    console.log(
      "Available Documents:",
      availableTurfs
    );

    console.log(
      "Returned:",
      turfs.length
    );

    console.log(
      "=================================="
    );


    return res.status(200).json({

      success: true,

      count: turfs.length,

      turfs:
        turfs.map(formatTurf),
    });


  } catch (error) {

    console.error(
      "❌ Get All Turfs Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to fetch turfs",
    });
  }
};


// =====================================
// GET TURF BY ID
// =====================================
const getTurfById = async (req, res) => {
  try {

    const { id } = req.params;


    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid Turf ID",
      });
    }


    const turf =
      await Turf.findById(id);


    if (!turf) {

      return res.status(404).json({

        success: false,

        message:
          "Turf Not Found",
      });
    }


    return res.status(200).json({

      success: true,

      turf: formatTurf(turf),
    });


  } catch (error) {

    console.error(
      "❌ Get Turf Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to fetch turf",
    });
  }
};


// =====================================
// UPDATE TURF
// =====================================
const updateTurf = async (req, res) => {
  try {

    const { id } = req.params;


    // =====================================
    // Validate ID
    // =====================================

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid Turf ID",
      });
    }


    // =====================================
    // Find Turf
    // =====================================

    const turf =
      await Turf.findById(id);


    if (!turf) {

      return res.status(404).json({

        success: false,

        message:
          "Turf Not Found",
      });
    }


    const body = req.body;


    // =====================================
    // Basic Details
    // =====================================

    if (body.name !== undefined)
      turf.name = body.name.trim();

    if (body.location !== undefined)
      turf.location =
        body.location.trim();

    if (body.sport !== undefined)
      turf.sport = body.sport;

    if (
      body.price !== undefined &&
      body.price !== ""
    )
      turf.price =
        Number(body.price);

    if (body.description !== undefined)
      turf.description =
        body.description;


    // =====================================
    // Owner
    // =====================================

    if (body.ownerName !== undefined)
      turf.ownerName =
        body.ownerName.trim();

    if (body.ownerPhone !== undefined)
      turf.ownerPhone =
        body.ownerPhone.trim();

    if (body.ownerEmail !== undefined)
      turf.ownerEmail =
        body.ownerEmail
          .trim()
          .toLowerCase();


    // =====================================
    // Address
    // =====================================

    if (body.address !== undefined)
      turf.address = body.address;

    if (body.city !== undefined)
      turf.city = body.city;

    if (body.state !== undefined)
      turf.state = body.state;

    if (body.pincode !== undefined)
      turf.pincode = body.pincode;


    // =====================================
    // Map
    // =====================================

    if (
      body.googleMapLink !== undefined
    )
      turf.googleMapLink =
        body.googleMapLink;


    if (
      body.latitude !== undefined &&
      body.latitude !== ""
    )
      turf.latitude =
        Number(body.latitude);


    if (
      body.longitude !== undefined &&
      body.longitude !== ""
    )
      turf.longitude =
        Number(body.longitude);


    // =====================================
    // Timing
    // =====================================

    if (
      body.openingTime !== undefined
    )
      turf.openingTime =
        body.openingTime;


    if (
      body.closingTime !== undefined
    )
      turf.closingTime =
        body.closingTime;


    // =====================================
    // Turf Details
    // =====================================

    if (
      body.turfSize !== undefined
    )
      turf.turfSize =
        body.turfSize;


    if (
      body.maxPlayers !== undefined &&
      body.maxPlayers !== ""
    )
      turf.maxPlayers =
        Number(body.maxPlayers);


    // =====================================
    // Facilities
    // =====================================

    const facilities = [
      "parking",
      "washroom",
      "drinkingWater",
      "floodLights",
      "changingRoom",
      "cafeteria",
      "wifi",
      "firstAid",
      "lockerRoom",
      "shower",
      "seatingArea",
    ];


    facilities.forEach((facility) => {

      if (
        body[facility] !== undefined
      ) {

        turf[facility] =
          toBoolean(
            body[facility]
          );
      }

    });


    // =====================================
    // Status
    // =====================================

    if (
      body.isAvailable !== undefined
    )
      turf.isAvailable =
        toBoolean(
          body.isAvailable
        );


    if (
      body.isFeatured !== undefined
    )
      turf.isFeatured =
        toBoolean(
          body.isFeatured
        );


    if (
      body.isVerified !== undefined
    )
      turf.isVerified =
        toBoolean(
          body.isVerified
        );


    // =====================================
    // Image
    // =====================================

    if (req.file) {

      turf.image =
        req.file.filename;
    }


    // =====================================
    // Save
    // =====================================

    await turf.save();


    return res.status(200).json({

      success: true,

      message:
        "Turf Updated Successfully",

      turf:
        formatTurf(turf),
    });


  } catch (error) {

    console.error(
      "❌ Update Turf Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to update turf",
    });
  }
};


// =====================================
// DELETE TURF
// =====================================
const deleteTurf = async (req, res) => {
  try {

    const { id } = req.params;


    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid Turf ID",
      });
    }


    const turf =
      await Turf.findById(id);


    if (!turf) {

      return res.status(404).json({

        success: false,

        message:
          "Turf Not Found",
      });
    }


    await turf.deleteOne();


    return res.status(200).json({

      success: true,

      message:
        "Turf Deleted Successfully",
    });


  } catch (error) {

    console.error(
      "❌ Delete Turf Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to delete turf",
    });
  }
};


// =====================================
// GET FEATURED TURFS
// =====================================
const getFeaturedTurfs = async (
  req,
  res
) => {

  try {

    const turfs =
      await Turf.find({
        isAvailable: true,
        isFeatured: true,
      })
        .sort({
          rating: -1,
          totalReviews: -1,
        })
        .limit(6);


    return res.status(200).json({

      success: true,

      count: turfs.length,

      turfs:
        turfs.map(formatTurf),
    });


  } catch (error) {

    console.error(
      "❌ Featured Turfs Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to fetch featured turfs",
    });
  }
};


// =====================================
// EXPORT
// =====================================
module.exports = {

  createTurf,

  getAllTurfs,

  getTurfById,

  updateTurf,

  deleteTurf,

  getFeaturedTurfs,
};