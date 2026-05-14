const express = require("express");
const router = express.Router();
const Show = require("../models/Show");

/* ADD ANIME */

router.post("/add", async(req,res)=>{

try{

const show = new Show({
title:req.body.title,
image:req.body.image,
episodes:req.body.episodes
});

await show.save();

res.json(show);

}catch(err){
res.status(500).json(err);
}

});

/* GET ALL ANIME */

router.get("/all", async(req,res)=>{

const shows = await Show.find();

res.json(shows);

});

/* GET SINGLE ANIME */
router.get("/:id", async(req,res)=>{
  try{
    const show = await Show.findById(req.params.id);
    res.json(show);
  }catch(err){
    res.status(500).json(err);
  }
});

module.exports = router;