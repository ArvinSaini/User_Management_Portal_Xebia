require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const existingAdmin = await User.findOne({ email: "admin@portal.com" });
    if (existingAdmin) {
      console.log("ℹ️  Default admin already exists. Skipping seed.");
      process.exit(0);
    }

    const admin = new User({
      name: "Super Admin",
      email: "admin@portal.com",
      phone: "0000000000",
      password: "Admin@123",
      role: "Admin",
      approvalStatus: "Approved",
      accountStatus: "Active",
    });

    await admin.save();

    console.log("✅ Default admin created:");
    console.log("   Email    : admin@portal.com");
    console.log("   Password : Admin@123");
    console.log("⚠️  Please change the password after first login!");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();
