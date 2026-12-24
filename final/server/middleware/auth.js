// CUSTOM MIDDLEWARE 2: only lets logged-in users through.
// The browser sends:  Authorization: Bearer <token>
const jwt = require("jsonwebtoken");

module.exports = function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Please log in first" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);   // { id, name, email }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Login expired or invalid. Please log in again" });
  }
};
