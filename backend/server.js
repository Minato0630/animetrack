const express = require("express")
const cors = require("cors")

const connectDB = require("./db")

const authRoutes = require("./routes/auth")
const showRoutes = require("./routes/shows")
const clubRoutes = require("./routes/clubs")
const reviewRoutes = require("./routes/reviews")
const pollRoutes = require("./routes/polls")
const adminRoutes = require("./routes/admin")
const watchlistRoutes = require("./routes/watchlist");

const app = express()

app.use(cors())
app.use(express.json())

connectDB()

app.use("/api/admin",adminRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/shows", showRoutes)
app.use("/api/clubs", clubRoutes)
app.use("/api/reviews", reviewRoutes)
app.use("/api/polls", pollRoutes)
app.use("/api/watchlist", watchlistRoutes)

app.listen(5000, () => {
 console.log("Server running on port 5000")
})

module.exports = app;