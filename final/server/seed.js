// Run once with:  npm run setup
// Adds the 8 products to MongoDB (safe to run again).
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  { id: 1, name: "BARREL FIT JEANS", meta: "BARREL FIT | MEN", price: 7490, image: "images/p1.jpg", section: "denim" },
  { id: 2, name: "BAGGY FIT JEANS", meta: "BAGGY FIT | MEN", price: 6990, image: "images/p2.jpg", section: "denim" },
  { id: 3, name: "WIDE LEG JEANS", meta: "WIDE LEG | MEN", price: 6990, image: "images/p3.jpg", section: "denim" },
  { id: 4, name: "STRAIGHT FIT CARPENTER JEANS", meta: "STRAIGHT FIT | MEN", price: 6990, image: "images/p4.jpg", section: "denim" },
  { id: 5, name: "CHECKERED SHIRT", meta: "REGULAR FIT | MEN", price: 6490, image: "images/p5.jpg", section: "focus" },
  { id: 6, name: "CHECKERED SHIRT", meta: "RELAXED FIT | MEN", price: 7490, image: "images/p6.jpg", section: "focus" },
  { id: 7, name: "DENIM SHACKET", meta: "RELAXED FIT | MEN", price: 9490, image: "images/p7.jpg", section: "focus" },
  { id: 8, name: "CHECKERED SHIRT", meta: "RELAXED FIT | MEN", price: 6290, image: "images/p8.jpg", section: "focus" }
];

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Copy .env.example to .env first.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  await Product.bulkWrite(
    products.map(p => ({
      updateOne: { filter: { id: p.id }, update: { $set: p }, upsert: true }
    }))
  );
  console.log(`${products.length} products saved`);

  await mongoose.disconnect();
  console.log("Setup finished. Now run: npm start");
}

main().catch(err => {
  console.error("Setup failed:", err.message);
  process.exit(1);
});
