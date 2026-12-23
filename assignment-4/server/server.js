require("dotenv").config();
const express = require("express");
const cors = require("cors");
const logger = require("./middleware/logger");

const app = express();

app.use(cors());           // allow the frontend to call us
app.use(express.json());   // understand JSON sent in request bodies
app.use(logger);           // our middleware: log every request

// A test route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Any other /api address: 404 not found
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});