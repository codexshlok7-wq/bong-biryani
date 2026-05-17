const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const { validateOrder } = require("../middleware/validate");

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
 * POST /api/order
 * Accepts a validated order, assigns an ID, timestamps it, and persists it.
 *
 * Body:
 * {
 *   customer: { name, phone, address, notes? },
 *   items: [{ id, name, price, quantity }]
 * }
 */
router.post("/", validateOrder, (req, res) => {
  try {
    const { customer, items } = req.body;

    // Calculate totals
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const taxRate = 0.05;
    const deliveryFee = 30;
    const tax = parseFloat((subtotal * taxRate).toFixed(2));
    const total = parseFloat((subtotal + tax + deliveryFee).toFixed(2));

    const newOrder = {
      orderId: "BB-" + uuidv4().slice(0, 8).toUpperCase(),
      status: "received",
      placedAt: new Date().toISOString(),
      estimatedTime: "30-45 minutes",
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.toString().trim(),
        address: customer.address.trim(),
        notes: customer.notes ? customer.notes.trim() : "",
      },
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        lineTotal: parseFloat((item.price * item.quantity).toFixed(2)),
      })),
      pricing: {
        subtotal,
        tax,
        deliveryFee,
        total,
      },
    };

    // Persist order
    const orders = readOrders();
    orders.push(newOrder);
    writeOrders(orders);

    console.log(`✅ New order placed: ${newOrder.orderId} by ${newOrder.customer.name}`);

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      orderId: newOrder.orderId,
      estimatedTime: newOrder.estimatedTime,
      total: newOrder.pricing.total,
    });
  } catch (err) {
    console.error("Error placing order:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to place order. Please try again." });
  }
});

/**
 * GET /api/order/:id
 * Retrieve a specific order by ID (for tracking)
 */
router.get("/:id", (req, res) => {
  try {
    const orders = readOrders();
    const order = orders.find((o) => o.orderId === req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch order." });
  }
});

module.exports = router;
