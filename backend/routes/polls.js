const express=require("express")
const router=express.Router()

const Poll=require("../models/Poll")

router.post("/create",async(req,res)=>{

 const poll=new Poll(req.body)

 await poll.save()

 res.json({msg:"poll created"})

})

router.get("/all",async(req,res)=>{

 const polls=await Poll.find()

 res.json(polls)

})

module.exports=router