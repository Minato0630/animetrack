const mongoose = require("mongoose");
const connectDB = require("./db");
const Show = require("./models/Show");

async function fetchRealRatings() {
  await connectDB();
  const shows = await Show.find({});
  
  for (let show of shows) {
    if (!show.rating || show.rating === 'N/A' || show.rating === '9.1') {
      try {
        console.log(`Fetching real rating for: ${show.title}`);
        const searchUrl = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(show.title)}&limit=1`;
        
        // Use native fetch
        const response = await fetch(searchUrl);
        const data = await response.json();
        
        if (data && data.data && data.data.length > 0) {
          const malRating = data.data[0].score;
          if (malRating) {
            show.rating = malRating.toString();
            await show.save();
            console.log(`Updated ${show.title} with rating ${malRating}`);
          } else {
            console.log(`No score found for ${show.title}`);
          }
        }
        
        // Add a delay to avoid rate limiting from Jikan API (max 3 req/sec usually, 1 sec is safe)
        await new Promise(resolve => setTimeout(resolve, 1500));
      } catch (err) {
        console.error(`Failed to fetch for ${show.title}:`, err.message);
      }
    } else {
      console.log(`Skipping ${show.title}, already has rating: ${show.rating}`);
    }
  }
  
  console.log("Finished updating ratings!");
  process.exit();
}

fetchRealRatings();
