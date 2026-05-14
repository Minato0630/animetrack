const express = require("express");
const router = express.Router();

const Watchlist = require("../models/Watchlist");

/* ADD TO WATCHLIST */

router.post("/add", async (req, res) => {

try {

const { user, showId, title, image, episodes, status } = req.body;

/* prevent duplicate */

const exist = await Watchlist.findOne({ user, showId });

if (exist) {
return res.json({ msg: "already" });
}

const item = new Watchlist({
user,
showId,
title,
image,
episodes,
watched: 0,
status: status || "Watching"
});

await item.save();

res.json(item);

} catch (err) {
console.log(err);
res.status(500).json({ msg: "Server error" });
}

});

/* GET USER WATCHLIST */

router.get("/:user", async (req, res) => {

try {

const list = await Watchlist.find({ user: req.params.user });

res.json(list);

} catch (err) {
res.status(500).json(err);
}

});

/* UPDATE EPISODES */

router.post("/update", async (req, res) => {

try {

const { id, watched } = req.body;

const item = await Watchlist.findById(id);

if (!item) {
return res.status(404).json({ msg: "Watchlist item not found" });
}

if (watched > item.episodes) {
return res.json({ msg: "Cannot exceed total episodes" });
}

item.watched = watched;

if (watched === item.episodes) {
item.status = "Completed";
}

await item.save();

res.json(item);

} catch (err) {
console.log(err);
res.status(500).json({ msg: "Server error" });
}

});

module.exports = router;