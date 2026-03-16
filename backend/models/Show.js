const mongoose = require("mongoose");

const showSchema = new mongoose.Schema({

title:String,
image:String,
episodes:Number,
streaming:String,
genre:String,
year:Number,
tags:[String]
});

module.exports = mongoose.model("Show",showSchema);