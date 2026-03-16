const mongoose = require("mongoose")

const reviewSchema = new mongoose.Schema({

 showId:String,
 user:String,
 rating:Number,
 comment:String

})

module.exports = mongoose.model("Review",reviewSchema)