const express = require("express");
const Product = require("../models/Product");
const Order = require("../models/Order");
const requireAuth = require("../middleware/auth");

const router = express.Router();
const SHIPPING = 299;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^03\d{2}-\d{7}$/;

// Every route in this file needs a logged-in user
router.use(requireAuth);

// POST /api/orders   body: { customer: {...}, items: [{ id, qty }] }
router.post("/", async (req, res, next) => {
  try {
    const { customer, items } = req.body || {};

    // ----- validate the request -----
    if (!customer || typeof customer !== "object") {
      return res.status(400).json({ error: "Customer details are missing" });
    }
    const name = String(customer.name || "").trim();
    const email = String(customer.email || "").trim();
    const phone = String(customer.phone || "").trim();
    const address = String(customer.address || "").trim();
    const city = String(customer.city || "").trim();

    if (name.length < 2 || address.length < 5 || !city) {
      return res.status(400).json({ error: "Name, address and city are required" });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: "Enter a valid email address" });
    }
    if (!PHONE_REGEX.test(phone)) {
      return res.status(400).json({ error: "Phone must look like 03XX-XXXXXXX" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "The cart is empty" });
    }

    // Combine repeated products and check every id and quantity
    const wanted = new Map();   // product id -> total quantity
    for (const item of items) {
      const id = Number(item.id);
      const qty = Number(item.qty);
      if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ error: "Each item needs a valid id and a quantity from 1 to 20" });
      }
      wanted.set(id, (wanted.get(id) || 0) + qty);
    }

    // Prices come from the DATABASE, never from the browser (the browser could lie)
    const ids = [...wanted.keys()];
    const found = await Product.find({ id: { $in: ids } }).lean();
    if (found.length !== ids.length) {
      return res.status(400).json({ error: "One or more products do not exist" });
    }

    const lines = found.map(p => ({
      productId: p.id,
      name: p.name,
      price: p.price,
      qty: wanted.get(p.id)
    }));
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    const total = subtotal + SHIPPING;

    // The items are stored INSIDE the order document, so it is saved all at once
    const order = await Order.create({
      user: req.user.id,
      customer: { name, email, phone, address, city },
      items: lines,
      subtotal,
      shipping: SHIPPING,
      total
    });

    res.status(201).json({
      orderId: order._id.toString().slice(-6).toUpperCase(),   // short code to show the customer
      createdAt: order.createdAt,
      subtotal,
      shipping: SHIPPING,
      total,
      items: lines
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders   -> the logged-in user's own orders
router.get("/", async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 }).lean();
    res.status(200).json(orders.map(o => ({
      orderId: o._id.toString().slice(-6).toUpperCase(),
      subtotal: o.subtotal,
      shipping: o.shipping,
      total: o.total,
      city: o.customer.city,
      createdAt: o.createdAt
    })));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
