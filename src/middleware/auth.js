// TODO: replace with real JWT validation

/**
 * @description Express middleware that lets the request through only when its `x-api-key` header matches `API_KEY` (default `dev-key`), and otherwise responds 401.
 * @param {import('express').Request} req - Incoming request, read for the `x-api-key` header.
 * @param {import('express').Response} res - Response, used to send `401 { error: "Unauthorized" }` on a bad or missing key.
 * @param {import('express').NextFunction} next - Called with no arguments when the key matches.
 * @returns {void} Nothing; the request is either passed on or answered with 401.
 */
function authenticate(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  if (apiKey === (process.env.API_KEY || 'dev-key')) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

module.exports = { authenticate };
