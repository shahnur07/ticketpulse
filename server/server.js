require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));
app.use(express.json({ limit: '16kb' }));

const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
const clientIndexPath = path.join(clientBuildPath, 'index.html');

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      uptime: process.uptime()
    }
  });
});

app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      name: 'TicketPulse API',
      version: '1.0.0',
      status: 'running',
      health: '/api/health',
      endpoints: {
        auth: '/api/auth',
        events: '/api/events',
        bookings: '/api/bookings'
      }
    }
  });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method}${req.originalUrl}`
  });
});

app.use(express.static(clientBuildPath, {
  etag: true,
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0
}));

app.get('*', (req, res, next) => {
  if (!fs.existsSync(clientIndexPath)) {
    return res.status(503).json({
      success: false,
      message: 'Frontend build is missing. Run npm run build in the client directory.'
    });
  }
  res.sendFile(clientIndexPath, (error) => {
    if (error) next(error);
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method}${req.originalUrl}`
  });
});
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error('Startup configuration missing. Copy server/.env.example to server/.env and fill in MONGO_URI and JWT_SECRET.');
  process.exit(1);
}

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`TicketPulse server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);
    console.error('Check MONGO_URI and MongoDB Atlas Network Access (allow 0.0.0.0/0 for development).');
    process.exit(1);
  }
};

start();
