const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const photoRoutes = require('./routes/photoRoutes');
const albumRoutes = require('./routes/albumRoutes');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Build allowed CORS origins from CLIENT_URL (supports comma-separated list)
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no Origin header (curl, server-to-server, mobile)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');

      if (
        normalized === 'http://localhost:5173' ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(normalized)
      ) {
        return callback(null, true);
      }

      // Allow Vercel deployment/preview URLs when CLIENT_URL is not yet configured on Vercel
      if (
        process.env.VERCEL === '1' &&
        allowedOrigins.length === 0 &&
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)
      ) {
        return callback(null, true);
      }

      const corsErr = new Error(`CORS blocked for origin: ${origin}`);
      corsErr.statusCode = 403;
      return callback(corsErr);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check (works even before DB routes)
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'MyPhotos API' });
});

app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'MyPhotos Backend Running' });
});

// Ensure MongoDB is connected before handling API routes (for serverless invocations)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/albums', albumRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size cannot exceed 50MB.' });
    }
    return res.status(400).json({ message: err.message });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error(`MongoDB connection error: ${error.message}`);
      process.exit(1);
    });
}

module.exports = app;
