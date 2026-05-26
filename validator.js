const { body, validationResult } = require('express-validator');

/**
 * Validation rules and input sanitization for contact submissions.
 */
const validateContactForm = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Name must be less than 100 characters')
    .escape(), // Sanitizes HTML special characters to prevent script injection

  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(), // Sanitizes and normalizes the email format

  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Message must be less than 2000 characters')
    .escape(), // Sanitizes HTML special characters

  /**
   * Middleware handler to verify validation results.
   */
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array().map((err) => ({
          field: err.path,
          message: err.msg,
        })),
      });
    }
    next();
  },
];

module.exports = {
  validateContactForm,
};
