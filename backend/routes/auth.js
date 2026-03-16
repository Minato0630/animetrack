const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = express.Router();
const User = require("../models/User");

const SECRET = "anime_secret";

/* REGISTER */

router.post("/register", async(req,res)=>{
  try {
	const {name,email,password} = req.body;

	/* check user exists */
	const exist = await User.findOne({email});

	if(exist){
	  return res.json({msg:"User already exists"});
	}

	/* hash password */
	const hash = await bcrypt.hash(password,10);

	const user = new User({
	  name,
	  email,
	  password:hash
	});

	await user.save();

	res.json({msg:"User registered successfully"});
  } catch(err) {
	res.status(500).json(err);
  }
});

/* LOGIN */

router.post("/login", async(req,res)=>{

 const {email,password} = req.body;

 const user = await User.findOne({email});

 if(!user) return res.json({msg:"User not found"});

 const match = await bcrypt.compare(password,user.password);

 if(!match) return res.json({msg:"Wrong password"});

 const token = jwt.sign({id:user._id},SECRET);

 res.json({token});

});

module.exports = router;