const { validationResult } = require('express-validator');

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const validate = (req, res, next) => {
  const r = validationResult(req);
  if (r.isEmpty()) return next();
  res.status(400).json({ error: 'Validation failed', details: r.array().map((e) => ({ field: e.path, message: e.msg })) });
};
const notFound = (req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
};
module.exports = { ApiError, asyncHandler, validate, notFound, errorHandler };
