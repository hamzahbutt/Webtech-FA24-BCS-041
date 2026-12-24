// Connection to PostgreSQL. Values come from the .env file.
require("dotenv").config();
const { Pool } = require("pg");

const config = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "outfitters"
};

const pool = new Pool(config);

module.exports = { pool, config };
