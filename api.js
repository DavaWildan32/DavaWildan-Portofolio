const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Import controllers
const { handleContactSubmission } = require('../controllers/contactController');

// Import middlewares
const { validateContactForm } = require('../middleware/validator');
const { contactRateLimiter } = require('../middleware/rateLimiter');

/**
 * @route GET /api/health
 * @desc  System health check endpoint
 * @access Public
 */
router.get('/health', (req, res) => {
  // Check MongoDB connection status (0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting)
  const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
  
  res.status(200).json({
    success: true,
    status: 'Healthy',
    timestamp: new Date().toISOString(),
    uptime: `${process.uptime().toFixed(2)}s`,
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development',
    memoryUsage: process.memoryUsage(),
  });
});

/**
 * @route POST /api/contact
 * @desc  Submit contact form, save message to DB, and send notifications
 * @access Public
 */
router.post('/contact', contactRateLimiter, validateContactForm, handleContactSubmission);

module.exports = router;
