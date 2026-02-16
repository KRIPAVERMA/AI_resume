const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware - Allow all origins (needed for PWA/APK, Render, and local dev)
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Handle preflight requests
app.options('*', cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ MongoDB Connected'))
.catch((err) => console.error('❌ MongoDB Connection Error:', err));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/resume', require('./routes/resume'));
app.use('/api/interview', require('./routes/interview'));
app.use('/api/tracker', require('./routes/tracker'));

// Health check for Render
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// ============ DIGITAL ASSET LINKS (TWA/APK Verification) ============
// This MUST be served at /.well-known/assetlinks.json for the APK to open
// as a standalone app instead of in a browser tab
app.get('/.well-known/assetlinks.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(JSON.stringify([{
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.onrender.airesume_backend_8sp3.twa",
      "sha256_cert_fingerprints": [
        "01:0B:D8:2C:96:84:0D:29:1F:82:66:0E:00:D4:08:64:FF:3F:C7:CF:24:59:38:64:67:0D:A5:F3:CF:62:A6:E8"
      ]
    }
  }], null, 2));
});

// ============ SERVE FRONTEND (Production) ============
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');

// Serve static files from frontend build
app.use(express.static(frontendDistPath));

// SPA catch-all: for any non-API route, serve index.html so React Router works
// This handles page refreshes, direct URL access, deep links from APK
app.get('*', (req, res) => {
  // Don't serve index.html for /api/* routes that weren't matched
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found' });
  }
  res.sendFile(path.join(frontendDistPath, 'index.html'));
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
  console.log(`📁 Serving frontend from: ${frontendDistPath}`);
});
