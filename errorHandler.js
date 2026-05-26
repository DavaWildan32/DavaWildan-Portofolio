/**
 * Centralized global error handling middleware.
 * Captures all unexpected application errors and returns a formatted JSON response.
 */
const errorHandler = (err, req, res, next) => {
  // Log error stack to console for developers
  console.error('Error occurred:', err.stack || err);

  // Set HTTP status code. If express default is 200, fallback to 500 (Internal Server Error)
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
    // Only expose full stack trace in development mode for security reasons
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;
