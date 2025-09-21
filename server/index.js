const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const weatherRoutes = require('./routes/weather');
const soilRoutes = require('./routes/soil');
const alertRoutes = require('./routes/alerts');
const marketplaceRoutes = require('./routes/marketplace');
const communityRoutes = require('./routes/community');
const governmentRoutes = require('./routes/government');
const adminRoutes = require('./routes/admin');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://keralasmartfarmer.com', 'https://admin.keralasmartfarmer.com']
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:8081'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Static files
app.use('/uploads', express.static('uploads'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/soil', authMiddleware, soilRoutes);
app.use('/api/alerts', authMiddleware, alertRoutes);
app.use('/api/marketplace', authMiddleware, marketplaceRoutes);
app.use('/api/community', authMiddleware, communityRoutes);
app.use('/api/government', authMiddleware, governmentRoutes);
app.use('/api/admin', authMiddleware, adminRoutes);

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('client/build'));
  app.use(express.static('admin/build'));
  
  app.get('*', (req, res) => {
    if (req.path.startsWith('/admin')) {
      res.sendFile(path.join(__dirname, 'admin/build/index.html'));
    } else {
      res.sendFile(path.join(__dirname, 'client/build/index.html'));
    }
  });
}

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kerala-smart-farmer', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  
  // Start server
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📱 Environment: ${process.env.NODE_ENV}`);
    console.log(`🌐 API Base URL: http://localhost:${PORT}/api`);
  });

  // Socket.io integration for real-time features
  const io = require('socket.io')(server, {
    cors: {
      origin: process.env.NODE_ENV === 'production' 
        ? ['https://keralasmartfarmer.com', 'https://admin.keralasmartfarmer.com']
        : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:8081'],
      methods: ['GET', 'POST']
    }
  });

  // Socket.io connection handling
  io.on('connection', (socket) => {
    console.log('👤 User connected:', socket.id);

    // Join farmer to their district room for localized alerts
    socket.on('join-district', (district) => {
      socket.join(`district-${district}`);
      console.log(`📍 User ${socket.id} joined district: ${district}`);
    });

    // Join farmer to their village room for hyperlocal updates
    socket.on('join-village', (village) => {
      socket.join(`village-${village}`);
      console.log(`🏘️ User ${socket.id} joined village: ${village}`);
    });

    // Handle crop health scan requests
    socket.on('crop-scan', async (data) => {
      try {
        // Process crop health scan
        const result = await require('./services/cropHealthService').analyzeCropImage(data.imageData);
        socket.emit('crop-scan-result', result);
      } catch (error) {
        socket.emit('crop-scan-error', { message: 'Failed to analyze crop image' });
      }
    });

    socket.on('disconnect', () => {
      console.log('👋 User disconnected:', socket.id);
    });
  });

  // Make io available to other modules
  app.set('io', io);

  // Start background services
  require('./services/weatherService').startWeatherUpdates();
  require('./services/alertService').startAlertMonitoring();

})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  mongoose.connection.close(() => {
    console.log('📦 MongoDB connection closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  mongoose.connection.close(() => {
    console.log('📦 MongoDB connection closed');
    process.exit(0);
  });
});

module.exports = app;
