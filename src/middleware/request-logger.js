/**
 * @description Express middleware that logs each request's timestamp, method and URL to the console.
 * @param {import('express').Request} req - Incoming request, read for `method` and `url`.
 * @param {import('express').Response} res - Response (unused).
 * @param {import('express').NextFunction} next - Called to continue to the next middleware.
 * @returns {void} Nothing.
 */
function requestLogger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
}

module.exports = { requestLogger };
