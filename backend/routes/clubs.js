const express = require("express")
const router = express.Router()

const Club = require("../models/Club")

/* CREATE CLUB */

router.post("/create", async(req,res)=>{

const club = new Club(req.body)

await club.save()

res.json(club)

})

/* GET CLUBS */

router.get("/all", async(req,res)=>{

const clubs = await Club.find()

res.json(clubs)

})

/* JOIN CLUB */

router.post("/join", async(req,res)=>{

const {clubId,user} = req.body

const club = await Club.findById(clubId)

if(!club.members.includes(user)){
club.members.push(user)
}

await club.save()

res.json(club)

})

module.exports = router