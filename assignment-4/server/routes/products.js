const express = require("express");
const Product = require("../models/Product");

const router = express.Router();
const FIELDS = "-_id id name meta price image section";   // hide Mongo's internal _id

// GET /api/products  -> all products
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().select(FIELDS).sort({ id: 1 }).lean();
    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id  -> one product
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "Product id must be a positive whole number" });
    }

    const product = await Product.findOne({ id }).select(FIELDS).lean();
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(200).json(product);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
