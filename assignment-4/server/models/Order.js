const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  productId: { type: Number, required: true },
  name:      String,
  price:     Number,
  qty:       Number
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  customer: {
    name: String,
    email: String,
    phone: String,
    address: String,
    city: String
  },
  items:    [itemSchema],     // the items are stored inside the order itself
  subtotal: Number,
  shipping: Number,
  total:    Number
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
