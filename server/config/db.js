
const mongoose = require("mongoose");

// ======================================
// MONGODB DATABASE CONNECTION
// ======================================

const connectDB = async () => {
  try {
    // Check MongoDB URI
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error(
        "MONGO_URI is missing. Please check your .env file."
      );
    }

    // Connect to MongoDB
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    // Connection success
    console.log("");
    console.log("==================================");
    console.log("🚀 TURF MANAGEMENT DATABASE");
    console.log("==================================");
    console.log("✅ MongoDB Connected Successfully");
    console.log("📂 Database :", conn.connection.name);
    console.log("🌐 Host     :", conn.connection.host);
    console.log("🔌 Port     :", conn.connection.port);
    console.log("==================================");

    // List database collections
    const collections = await conn.connection.db
      .listCollections()
      .toArray();

    console.log("📋 Collections:");

    if (collections.length === 0) {
      console.log("   No collections found yet.");
    } else {
      collections.forEach((collection) => {
        console.log(`   📁 ${collection.name}`);
      });
    }

    console.log("==================================");
    console.log("");

    return conn;

  } catch (error) {
    console.error("");
    console.error("==================================");
    console.error("❌ MONGODB CONNECTION FAILED");
    console.error("==================================");
    console.error("Reason:", error.message);
    console.error("==================================");

    // Exit if database connection fails
    process.exit(1);
  }
};

// ======================================
// EXPORT DATABASE CONNECTION
// ======================================

module.exports = connectDB;