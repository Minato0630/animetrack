const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const connectDB = require("./db");

const fix = async () => {
  await connectDB();
  const adminEmail = "admin@gmail.com";
  let admin = await User.findOne({ email: adminEmail });
  if (admin) {
    const hash = await bcrypt.hash("adminanimtrack1", 10);
    admin.password = hash;
    await admin.save();
    console.log("Admin password hashed and updated.");
  }
  process.exit();
};

fix();
