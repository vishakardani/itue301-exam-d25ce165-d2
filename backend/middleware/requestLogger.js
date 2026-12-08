module.exports = function requestLogger(req, res, next) {
  const start = performance.now();
  const { method, path } = req;

  res.on('finish', () => {
    const elapsed = (performance.now() - start).toFixed(2);
    console.log(`[${method}] [${path}] [${res.statusCode}] [${elapsed} ms]`);
  });

  next();
};