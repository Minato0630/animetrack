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

/* DELETE SHOW BY NAME */
router.delete("/show/name/:name", async(req,res)=>{
 const show = await Show.findOneAndDelete({ title: { $regex: new RegExp('^' + req.params.name + '$', 'i') } })
 if(show) res.json({msg:"Anime deleted successfully"})
 else res.status(404).json({msg:"Anime not found"})
})

/* DELETE CLUB */
router.delete("/club/:id", async(req,res)=>{
 await Club.findByIdAndDelete(req.params.id)
 res.json({msg:"Club deleted"})
})

/* DELETE CLUB BY NAME */
router.delete("/club/name/:name", async(req,res)=>{
 const club = await Club.findOneAndDelete({ name: { $regex: new RegExp('^' + req.params.name + '$', 'i') } })
 if(club) res.json({msg:"Club deleted successfully"})
 else res.status(404).json({msg:"Club not found"})
})

module.exports = router