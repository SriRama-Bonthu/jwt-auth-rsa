const rateLimit = require("express-rate-limit");

const loginRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // limit each IP to 5 requests per windowMs
  standardHeaders: true, // adds RateLimit headers
  legacyHeaders: false,

  handler: (req, res) => {
    const retryAfter = Math.ceil(
      (req.rateLimit.resetTime - Date.now()) / 1000
    );

    res.set("Retry-After", retryAfter.toString());

    return res.status(429).json({
      error: "too_many_requests",
      message: "Too many login attempts. Please try again later.",
    });
  },
});

module.exports = loginRateLimiter;
