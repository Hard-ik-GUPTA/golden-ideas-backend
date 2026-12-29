const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const { connectDB } = require('./config/db');
const authRouter = require('./router/authRouter');
const categoryQuestionRouter = require('./router/categoryQuestionRouter');
const settingsRouter = require('./router/settingsRouter');
const submissionRouter = require('./router/submissionRouter');
const errorHandlerMiddleware = require('./errorHandler/erroHandler');

// Load environment variables
require('dotenv').config({
  path: path.resolve(__dirname, '../atlas-credentials.env'),
});

const app = express();

// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3001',
      'http://192.168.1.2:3001',
      'https://goldenideas.co.in',
      'https://goldenideas-aeq296.web.app',
      'https://goldenideas-aeq296.firebaseapp.com',
    ];
    const isLanOrigin = /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:3001$/.test(origin);

    if (!origin || allowedOrigins.includes(origin) || isLanOrigin) {
      return callback(null, true);
    }

    console.log('CORS: Blocking origin:', origin);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true, // Allow cookies to be sent with requests
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['set-cookie'],
};

// Log all requests for debugging
app.use((req, res, next) => {
  console.log('Request:', req.method, req.path, 'Origin:', req.headers.origin);
  next();
});

app.use(cors(corsOptions));

// Middleware
app.use(express.json({ limit: '4mb' }));
app.use(cookieParser());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/questions', categoryQuestionRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/submissions', submissionRouter);

// Handle 404 for undefined routes
app.use((req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server!`,
  });
});

// Global Error Handling Middleware
app.use(errorHandlerMiddleware);

/**
 * Start Server Function
 * Starts the Express server and attempts to connect to database
 */
const start = async () => {
  try {
    // Start server first (so it's available even if DB connection fails)
    const PORT = process.env.PORT || 3000;
    const server = app.listen(PORT,'0.0.0.0', () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Then attempt to connect to database (non-blocking)
    connectDB().catch(err => {
      console.error('Database connection failed (server still running):', err.message);
      console.log('Please whitelist your IP in MongoDB Atlas Network Access');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error('UNHANDLED REJECTION! Shutting down...');
      console.error(err.name, err.message);
      server.close(() => {
        process.exit(1);
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      console.error('UNCAUGHT EXCEPTION! Shutting down...');
      console.error(err.name, err.message);
      process.exit(1);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

// Start the application
start();

