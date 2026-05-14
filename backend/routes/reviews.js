const express=require("express")
const router=express.Router()

const Review=require("../models/Review")

router.post("/add",async(req,res)=>{

 const review=new Review(req.body)

 await review.save()

 res.json({msg:"review added"})

})
router.get("/user/:user", async(req,res)=>{
 const reviews=await Review.find({user:req.params.user})
 res.json(reviews)
})

router.get("/:showId",async(req,res)=>{

 const reviews=await Review.find({showId:req.params.showId})

 res.json(reviews)

})

module.exports=router