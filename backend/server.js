const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc)
    if (!origin) return callback(null, true);
    // Allow all onrender.com subdomains, localhost, and FRONTEND_URL
    const allowed = [
      /\.onrender\.com$/,
      /localhost/,
      /127\.0\.0\.1/
    ];
    if (process.env.FRONTEND_URL) {
      allowed.push(new RegExp(process.env.FRONTEND_URL.replace(/https?:\/\//, '').replace(/\./g, '\\.')));
    }
    const isAllowed = allowed.some(pattern => pattern.test(origin));
    callback(null, isAllowed);
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ MongoDB Connected'))
.catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/resume', require('./routes/resume'));
app.use('/api/interview', require('./routes/interview'));
app.use('/api/tracker', require('./routes/tracker'));

// Health check for Render
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: '🚀 AI Resume & Interview Prep API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      auth: '/api/auth',
      resume: '/api/resume',
      interview: '/api/interview',
      tracker: '/api/tracker'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
