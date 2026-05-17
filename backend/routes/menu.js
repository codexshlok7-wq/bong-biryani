const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");

const MENU_FILE = path.join(__dirname, "../data/menu.json");

/**
 * GET /api/menu
 * Returns all menu items, optionally filtered by category.
 * Query: ?category=biryani
 */
router.get("/", (req, res) => {
  try {
    const raw = fs.readFileSync(MENU_FILE, "utf-8");
    let menu = JSON.parse(raw);

    const { category } = req.query;
    if (category && category !== "all") {
      menu = menu.filter(
        (item) => item.category.toLowerCase() === category.toLowerCase()
      );
    }

    res.json({
      success: true,
      count: menu.length,
      data: menu,
    });
  } catch (err) {
    console.error("Error reading menu:", err.message);
    res.status(500).json({ success: false, message: "Failed to load menu." });
  }
});

module.exports = router;
