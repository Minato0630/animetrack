const express = require("express")
const router = express.Router()

const Show = require("../models/Show")
const Club = require("../models/Club")
const User = require("../models/User")

/* GET ALL USERS */

router.get("/users", async(req,res)=>{
 const users = await User.find()
 res.json(users)
})

/* DELETE SHOW */

router.delete("/show/:id", async(req,res)=>{
 await Show.findByIdAndDelete(req.params.id)
 res.json({msg:"Anime deleted"})
})

/* DELETE CLUB */

router.delete("/club/:id", async(req,res)=>{
 await Club.findByIdAndDelete(req.params.id)
 res.json({msg:"Club deleted"})
})

module.exports = router