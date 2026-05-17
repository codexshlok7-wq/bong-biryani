require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

const menuRoutes = require("./routes/menu");
const orderRoutes = require("./routes/orders");

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/menu", menuRoutes);
app.use("/api/order", orderRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Bong Biryani API is running 🍛",
    timestamp: new Date().toISOString(),
  });
});

// ─── Catch-all: serve frontend SPA ────────────────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ─── Database & Server Initialization ─────────────────────────────────────────
const MONGODB_URI = process.env.MONGODB_URI;

if (MONGODB_URI) {
  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log("✅ Connected to MongoDB");
      startServer();
    })
    .catch((err) => {
      console.error("❌ MongoDB connection error:", err.message);
      console.log("⚠️  Falling back to file-based storage...");
      startServer();
    });
} else {
  console.log("⚠️  No MONGODB_URI found in environment variables. Using local file storage for testing.");
  startServer();
}

function startServer() {
  app.listen(PORT, () => {
    console.log(`\n🍛 Bong Biryani Server is live!`);
    console.log(`   Local:  http://localhost:${PORT}`);
    console.log(`   API:    http://localhost:${PORT}/api/health\n`);
  });
}

module.exports = app;
