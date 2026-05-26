const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/api');
const errorHandler = require('./middleware/errorHandler');

// 1. Load Environment Variables
dotenv.config();

// 2. Connect to Database (Optional: skip process termination if you want app to run even without DB during initial local setups)
connectDB();

// 3. Initialize Express App
const app = express();

// 4. Configure Cross-Origin Resource Sharing (CORS)
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigin = process.env.FRONTEND_URL || '*';
    
    // In production, restrict to frontend domain. If frontend domain is '*', allow all.
    if (allowedOrigin === '*' || !origin) {
      callback(null, true);
    } else if (allowedOrigin === origin || allowedOrigin.split(',').includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// 5. Body Parsing Middlewares
app.use(express.json()); // Parses application/json
app.use(express.urlencoded({ extended: true })); // Parses application/x-www-form-urlencoded

// 6. Base Root Route (Welcome message)
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Portfolio Backend API system. Visit /api/health for system status.',
  });
});

// 7. Register API Routes
app.use('/api', apiRoutes);

// 8. Handle 404 (Not Found) Routes
app.use((req, res, next) => {
  res.status(404);
  const error = new Error(`Not Found - ${req.originalUrl}`);
  next(error);
});

// 9. Centralized Error Handler Middleware (MUST be registered last)
app.use(errorHandler);

// 10. Start Server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections gracefully
process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Promise Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
