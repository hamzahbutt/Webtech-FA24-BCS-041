require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const logger = require("./middleware/logger");
const productRoutes = require("./routes/products");
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error("JWT_SECRET or MONGO_URI is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const app = express();

app.use(cors());           // lets the frontend (another port) call this API
app.use(express.json());   // reads JSON request bodies
app.use(logger);           // custom middleware: logs every request

app.get("/api/health", (req, res) => res.status(200).json({ status: "ok" }));
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// Any other /api address -> 404
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler (4 arguments = Express treats it as the error handler)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body is not valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

// Connect to MongoDB first, then start listening
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`API running at http://localhost:${PORT}/api`);
    });
  })
  .catch(err => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
