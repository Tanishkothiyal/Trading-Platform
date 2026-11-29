const rateLimit = require("express-rate-limit");

// Rate limiting is disabled while running automated tests so a test suite does
// not accidentally hit the same limits a real client would.
const skip = () =>
  process.env.NODE_ENV === "test" || process.env.DISABLE_RATE_LIMIT === "true";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip,
  message: {
    success: false,
    message: "Too many login attempts. Please try again in a few minutes.",
    data: null,
  },
});

const orderLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip,
  message: {
    success: false,
    message: "Too many order requests. Please slow down and try again.",
    data: null,
  },
});

module.exports = { authLimiter, orderLimiter };
