const mongoose = require("mongoose");
const connectDB = require("./db");
const Show = require("./models/Show");
const fs = require("fs");

const seedDB = async () => {
  await connectDB();
  try {
    const data = JSON.parse(fs.readFileSync("../shows.json", "utf-8"));
    
    // Clear existing shows to avoid duplicates and ensure new ones are added
    await Show.deleteMany({});
    
    await Show.insertMany(data);
    console.log("Database cleared and seeded with new shows.json!");
  } catch (err) {
    console.error("Error seeding DB:", err);
  }
  process.exit();
};

seedDB();
