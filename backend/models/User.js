const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({

 name:String,
 email:String,
 password:String,
 role:{type:String,default:"user"},
 avatar: { type: String, default: "" },
 bio: { type: String, default: "" },
 favouriteAnime: { type: String, default: "" },
 watchlist:[String],
 joinedClubs:[String]

})

module.exports = mongoose.model("User",userSchema)