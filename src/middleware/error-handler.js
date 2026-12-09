/**
 * @description Express error-handling middleware that logs the error and responds with `{ error: "<message>" }` using the error's status, or 500 when it has none.
 * @param {{ status?: number, message?: string, stack?: string }} err - The error forwarded by a handler through `next(err)`.
 * @param {import('express').Request} req - Incoming request (unused).
 * @param {import('express').Response} res - Response the JSON error body is written to.
 * @param {import('express').NextFunction} next - Unused, but required so Express treats this as an error handler.
 * @returns {void} Nothing; the response is sent.
 */
function errorHandler(err, req, res, next) {
  console.error(err.stack || err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
}

module.exports = { errorHandler };
