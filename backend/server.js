import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';

// Load environment variables from .env (if present)
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware: allow requests from configured frontend origin(s) and parse JSON bodies
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error('CORS policy: origin not allowed.');
      corsError.status = 403;
      return callback(corsError);
    },
    credentials: true,
  })
);
app.use(express.json());

// Server and database health check endpoint
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    status: isDbConnected ? 'ok' : 'error',
    message: 'ApplyTrack backend server is running',
    database: isDbConnected ? 'connected' : 'disconnected',
  });
});

// Authentication, application, dashboard, and interview routes
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/interviews', interviewRoutes);

// JSON 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized JSON error handler (never expose stack traces to clients)
app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON in request body.' });
  }

  const statusCode = err.status || err.statusCode || 500;
  const message =
    statusCode >= 500 ? 'Internal server error.' : err.message || 'Request error.';

  if (statusCode >= 500) {
    console.error('Unhandled server error:', err.message);
  }

  return res.status(statusCode).json({ message });
});

// Connect to MongoDB first, then start the Express server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server due to database error: ${error.message}`);
    process.exit(1);
  }
};

startServer();
