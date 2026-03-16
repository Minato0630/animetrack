const mongoose = require("mongoose");

const watchlistSchema = new mongoose.Schema({

user:String,
showId:String,
title:String,
image:String,
episodes:Number,
watched:{
type:Number,
default:0
},
status:{
type:String,
default:"Watching"
}

});

module.exports = mongoose.model("Watchlist",watchlistSchema);