const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/User");

dotenv.config({ path: "./.env" });

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.SUPER_ADMIN_EMAIL;
    const existing = await User.findOne({ email });

    if (existing) {
      console.log("Super admin already exists");
    } else {
      await User.create({
        name: process.env.SUPER_ADMIN_NAME || "Super Admin",
        email,
        password: process.env.SUPER_ADMIN_PASSWORD || "Admin@123",
        role: "super_admin",
        status: "active"
      });
      console.log("Super admin created");
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

seed();
