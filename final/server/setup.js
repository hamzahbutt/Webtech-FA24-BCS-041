// Run once with:  npm run setup
// 1) creates the database (if missing)  2) creates the tables  3) adds the 8 products
const fs = require("fs");
const path = require("path");
const { Client } = require("pg");
const { pool, config } = require("./db");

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
  if (!/^\w+$/.test(config.database)) {
    throw new Error("DB_NAME may only contain letters, numbers and underscores");
  }

  // Step 1: connect to the default "postgres" database and create ours if needed
  const admin = new Client({ ...config, database: "postgres" });
  await admin.connect();
  const found = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [config.database]);
  if (found.rowCount === 0) {
    await admin.query(`CREATE DATABASE ${config.database}`);
    console.log(`Created database "${config.database}"`);
  } else {
    console.log(`Database "${config.database}" already exists`);
  }
  await admin.end();

  // Step 2: create the tables
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(sql);
  console.log("Tables are ready");

  // Step 3: add (or update) the products
  for (const p of products) {
    await pool.query(
      `INSERT INTO products (id, name, meta, price, image, section)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE
       SET name = $2, meta = $3, price = $4, image = $5, section = $6`,
      [p.id, p.name, p.meta, p.price, p.image, p.section]
    );
  }
  console.log(`${products.length} products saved`);

  await pool.end();
  console.log("Setup finished. Now run: npm start");
}

main().catch(err => {
  console.error("Setup failed:", err.message);
  process.exit(1);
});
