require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");

const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.MONGODB_URI || !name || !email || !password) {
    throw new Error("MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required");
  }

  await connectDB();

  let admin = await User.findOne({ email }).select("+password");
  if (!admin) {
    admin = await User.create({ name, email, password, role: "ADMIN" });
    console.log(`Created admin: ${admin.email}`);
  } else if (admin.role !== "ADMIN") {
    throw new Error("Configured admin email belongs to a STUDENT account");
  } else {
    console.log(`Admin already exists: ${admin.email}`);
  }

  await require("mongoose").disconnect();
};

seedAdmin().catch(async (error) => {
  console.error("Admin seed failed:", error.message);
  await require("mongoose").disconnect();
  process.exit(1);
});
