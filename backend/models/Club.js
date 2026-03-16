const mongoose = require("mongoose")

const clubSchema = new mongoose.Schema({

 name:String,
 description:String,
 members:[String],
 posts:[String]

})

module.exports = mongoose.model("Club",clubSchema)