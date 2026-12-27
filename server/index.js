const express = require("express");
const cors = require("cors");
const authRoute = require("./routes/authRoute");
const storyRoute = require("./routes/storyRoute");
const chapterRoute = require("./routes/chapterRoute");
const helmet = require("helmet");

const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
const port = process.env.PORT || 5000;
const mongoURI = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoURI) {
  throw new Error("MONGODB_URI is not defined in server/.env");
}

if (!jwtSecret) {
  throw new Error("JWT_SECRET is not defined in server/.env");
}

mongoose.connect(mongoURI).catch((error) => {
  console.error("Error connecting to MongoDB:", error);
  process.exit(1);
});

const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => {
  console.log("Connected to MongoDB");
});

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoute);
app.use("/api/story", storyRoute);
app.use("/api/chapter", chapterRoute);

app.get("/api/health", (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ status: dbUp ? "ok" : "db unavailable" });
});

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({ message: "Internal server error" });
});

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});
