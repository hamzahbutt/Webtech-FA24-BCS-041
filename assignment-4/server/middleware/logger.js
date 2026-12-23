// Custom middleware: runs for every request and prints one line
function logger(req, res, next) {
  const time = new Date().toLocaleTimeString();
  console.log(time + "  " + req.method + "  " + req.url);
  next();   // pass the request on to the next step
}

module.exports = logger;