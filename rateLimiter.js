const rateLimit = require('express-rate-limit');

/**
 * Basic rate limiting to secure contact endpoints from brute-force spam.
 * Restricts requests from a single IP to 5 requests per 15 minutes.
 */
const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 5, // Limit each IP to 5 contact requests per window
  message: {
    success: false,
    message: 'Too many contact submissions from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

module.exports = {
  contactRateLimiter,
};
