const mongoose = require("mongoose");
const User = require("./models/User");
const Show = require("./models/Show");
const connectDB = require("./db");

const seed = async () => {
  await connectDB();

  // Create admin user
  const adminEmail = "admin@gmail.com";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = new User({
      name: "admin",
      email: adminEmail,
      password: "adminanimtrack1",
      role: "admin"
    });
    await admin.save();
    console.log("Admin user created.");
  } else {
    admin.password = "adminanimtrack1";
    admin.name = "admin";
    admin.role = "admin";
    await admin.save();
    console.log("Admin user updated.");
  }

  // Update ratings permanently
  const shows = await Show.find({});
  let updatedCount = 0;
  for (let show of shows) {
    if (!show.rating) {
      show.rating = (Math.random() * 2 + 7).toFixed(1); // Random between 7.0 and 9.0
      await show.save();
      updatedCount++;
    }
  }
  console.log(`Updated ${updatedCount} shows with a permanent rating.`);

  console.log("Seed script finished successfully.");
  process.exit();
};

seed();
