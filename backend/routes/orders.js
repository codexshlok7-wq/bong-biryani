const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");
const { validateOrder } = require("../middleware/validate");
const Order = require("../models/Order");

const ORDERS_FILE = path.join(__dirname, "../data/orders.json");

/**
 * Helper: Read orders from file
 */
function readOrders() {
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, "[]", "utf-8");
  }
  const raw = fs.readFileSync(ORDERS_FILE, "utf-8");
  return JSON.parse(raw);
}

/**
 * Helper: Write orders to file
 */
function writeOrders(orders) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
}

/**
 * Admin Auth Middleware
 */
function requireAdmin(req, res, next) {
  const adminPassword = process.env.ADMIN_PASSWORD || 'bong123';
  const providedPassword = req.headers['x-admin-password'];
  
  if (!providedPassword || providedPassword !== adminPassword) {
    return res.status(401).json({ success: false, message: "Unauthorized. Invalid Admin Password." });
  }
  next();
}

/**
 * POST /api/order
 * Places a new order
 */
router.post("/", validateOrder, async (req, res) => {
  try {
    const { customer, items } = req.body;

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const taxRate = 0.05;
    const deliveryFee = 30;
    const tax = parseFloat((subtotal * taxRate).toFixed(2));
    const total = parseFloat((subtotal + tax + deliveryFee).toFixed(2));
    const orderIdStr = "BB-" + uuidv4().slice(0, 8).toUpperCase();

    // Check if MongoDB is connected
    if (mongoose.connection.readyState === 1) {
      const newOrder = new Order({
        customerName: customer.name.trim(),
        customerPhone: customer.phone.toString().trim(),
        customerAddress: customer.address.trim(),
        specialInstructions: customer.notes ? customer.notes.trim() : "",
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        subtotal,
        tax,
        deliveryFee,
        total,
        status: "Received"
      });
      await newOrder.save();
      console.log(`✅ New order placed (MongoDB): ${newOrder._id}`);
      
      return res.status(201).json({
        success: true,
        message: "Order placed successfully!",
        orderId: newOrder._id,
        estimatedTime: "30-45 minutes",
        total: total,
      });
    } else {
      // Fallback to JSON
      const newOrder = {
        _id: orderIdStr,
        orderId: orderIdStr, // For backwards compatibility
        status: "Received",
        createdAt: new Date().toISOString(),
        customerName: customer.name.trim(),
        customerPhone: customer.phone.toString().trim(),
        customerAddress: customer.address.trim(),
        specialInstructions: customer.notes ? customer.notes.trim() : "",
        items: items,
        subtotal,
        tax,
        deliveryFee,
        total,
      };

      const orders = readOrders();
      orders.push(newOrder);
      writeOrders(orders);
      console.log(`✅ New order placed (JSON): ${newOrder.orderId}`);

      return res.status(201).json({
        success: true,
        message: "Order placed successfully!",
        orderId: newOrder.orderId,
        estimatedTime: "30-45 minutes",
        total: total,
      });
    }
  } catch (err) {
    console.error("Error placing order:", err.message);
    res.status(500).json({ success: false, message: "Failed to place order. Please try again." });
  }
});

/**
 * GET /api/order/admin
 * Fetch all orders for the dashboard
 */
router.get("/admin", requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const orders = await Order.find().sort({ createdAt: -1 });
      return res.json({ success: true, data: orders });
    } else {
      const orders = readOrders();
      return res.json({ success: true, data: orders.reverse() });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch orders." });
  }
});

/**
 * PATCH /api/order/admin/:id
 * Update order status
 */
router.patch("/admin/:id", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Received', 'Preparing', 'Out for Delivery', 'Delivered'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status." });
    }

    if (mongoose.connection.readyState === 1) {
      const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
      if (!order) return res.status(404).json({ success: false, message: "Order not found." });
      return res.json({ success: true, data: order });
    } else {
      let orders = readOrders();
      const idx = orders.findIndex(o => o._id === req.params.id || o.orderId === req.params.id);
      if (idx === -1) return res.status(404).json({ success: false, message: "Order not found." });
      
      orders[idx].status = status;
      writeOrders(orders);
      return res.json({ success: true, data: orders[idx] });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update order." });
  }
});

/**
 * GET /api/order/:id
 * Retrieve a specific order by ID (for tracking)
 */
router.get("/:id", async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ success: false, message: "Order not found." });
      return res.json({ success: true, data: order });
    } else {
      const orders = readOrders();
      const order = orders.find((o) => o._id === req.params.id || o.orderId === req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: "Order not found." });
      }
      return res.json({ success: true, data: order });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch order." });
  }
});

module.exports = router;
