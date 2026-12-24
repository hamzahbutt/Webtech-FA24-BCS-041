const mongoose = require("mongoose");

// "id" is our own simple number (1, 2, 3...) so the frontend does not change.
const productSchema = new mongoose.Schema({
  id:      { type: Number, required: true, unique: true },
  name:    { type: String, required: true },
  meta:    String,
  price:   { type: Number, required: true, min: 0 },
  image:   String,
  section: String
});

module.exports = mongoose.model("Product", productSchema);
