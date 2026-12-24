// CUSTOM MIDDLEWARE 1: prints one line for every request, e.g.
// GET /api/products 200 12ms
module.exports = function logger(req, res, next) {
  const start = Date.now();

  // "finish" fires when the response has been sent, so we know the status code
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });

  next();   // pass the request on to the next step
};
