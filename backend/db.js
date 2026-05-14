const mongoose = require("mongoose")

const connectDB = async () => {
 try{
  await mongoose.connect("mongodb+srv://pandiyagokul_db_user:anitrack%40123@cluster0.egvlwdy.mongodb.net/anitrack")
  console.log("MongoDB Connected")
 }
 catch(err){
  console.log(err)
 }
}

module.exports = connectDB