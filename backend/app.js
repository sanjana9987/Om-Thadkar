const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');

const authRoutes = require('./routes/auth');
const artworkRoutes = require('./routes/artworks');
const exhibitionRoutes = require('./routes/exhibitions');
const contactRoutes = require('./routes/contact');
const settingsRoutes = require('./routes/settings');
const liveUpdates = require('./services/liveUpdates');

const app = express();

// Security Middleware (configured so images/fonts load smoothly)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false // Disabled so CDNs (Bootstrap, Google Fonts, FontAwesome) load without friction
}));
app.use(compression({
  filter: (req, res) => {
    if (req.headers.accept && req.headers.accept.includes('text/event-stream')) {
      return false;
    }
    return compression.filter(req, res);
  }
}));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static Folders
const rootDir = path.join(__dirname, '..');
const uploadsDir = path.join(__dirname, 'uploads');
const frontendDir = path.join(rootDir, 'frontend');
const adminDir = path.join(rootDir, 'admin');

// Uploads & Static Assets with mutual fallback (avoids broken images if paths vary)
app.use('/uploads', express.static(uploadsDir));
app.use('/uploads', express.static(path.join(frontendDir, 'images')));
app.use('/uploads/artworks', express.static(path.join(frontendDir, 'images')));
app.use('/images', express.static(path.join(frontendDir, 'images')));
app.use('/images', express.static(uploadsDir));
const staticNoCache = {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }
  }
};
app.use('/css', express.static(path.join(frontendDir, 'css'), staticNoCache));
app.use('/js', express.static(path.join(frontendDir, 'js'), staticNoCache));
app.use('/assets', express.static(path.join(frontendDir, 'assets')));
app.use('/fonts', express.static(path.join(frontendDir, 'fonts')));

// Admin Static Assets
app.use('/admin/css', express.static(path.join(adminDir, 'css'), staticNoCache));
app.use('/admin/js', express.static(path.join(adminDir, 'js'), staticNoCache));

// Public Page Routes (supporting clean URLs and .html extensions)
app.get(['/', '/index.html', '/index.php'], (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'index.html'));
});

app.get(['/about', '/about.html', '/about-us', '/about-us.html'], (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'about.html'));
});

app.get(['/gallery', '/gallery.html'], (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'gallery.html'));
});

app.get(['/exhibition', '/exhibition.html', '/exhibitions', '/exhibitions.html'], (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'exhibition.html'));
});

app.get(['/contact', '/contact.html', '/contact-us', '/contact-us.html'], (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'contact.html'));
});

// Admin Page Routes (supporting clean URLs and .html extensions)
app.get(['/admin', '/admin/', '/admin/index.html', '/admin/index.php'], (req, res) => {
  res.sendFile(path.join(adminDir, 'pages', 'index.html'));
});

app.get(['/admin/login', '/admin/login.html'], (req, res) => {
  res.sendFile(path.join(adminDir, 'pages', 'login.html'));
});

app.get(['/admin/gallery', '/admin/gallery.html'], (req, res) => {
  res.sendFile(path.join(adminDir, 'pages', 'gallery.html'));
});

app.get(['/admin/exhibitions', '/admin/exhibitions.html'], (req, res) => {
  res.sendFile(path.join(adminDir, 'pages', 'exhibitions.html'));
});

app.get(['/admin/enquiries', '/admin/enquiries.html'], (req, res) => {
  res.sendFile(path.join(adminDir, 'pages', 'enquiries.html'));
});

app.get(['/admin/settings', '/admin/settings.html'], (req, res) => {
  res.sendFile(path.join(adminDir, 'pages', 'settings.html'));
});

// Ensure API responses are never cached by browsers or reverse proxies
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/artworks', artworkRoutes);
app.use('/api/exhibitions', exhibitionRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/settings', settingsRoutes);

// Real-Time Server-Sent Events (SSE) Live Update Stream
app.get('/api/live-updates', (req, res) => {
  liveUpdates.subscribe(req, res);
});

app.get('/api/live-updates/status', (req, res) => {
  res.json({
    success: true,
    activeClients: liveUpdates.getClientCount(),
    timestamp: new Date().toISOString()
  });
});

// Comprehensive Health check for easy cPanel diagnostics
app.get('/api/health', async (req, res) => {
  let dbStatus = 'connected';
  let dbError = null;
  let dbDriver = 'unknown';
  let targetDb = process.env.DB_NAME || 'om_thadkar_db';

  try {
    const pool = require('./config/db');
    const conn = await pool.getConnection();
    conn.release();
    dbDriver = pool.driver;
    targetDb = pool.activeDatabase || targetDb;
    if (pool.isFallback || dbDriver === 'json_fallback') {
      dbStatus = 'disconnected';
      dbError = pool.lastError || 'MySQL connection failed; running in read-only JSON fallback.';
    }
  } catch (err) {
    dbStatus = 'disconnected';
    dbError = err.message;
  }

  const isHealthy = dbStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'healthy' : 'degraded',
    server: 'running',
    passenger: typeof PhusionPassenger !== 'undefined',
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'production',
    database: {
      status: dbStatus,
      driver: dbDriver,
      error: dbError,
      targetDb
    },
    artist: 'Om Thadkar Charcoal Fine Art',
    timestamp: new Date().toISOString()
  });
});

// Global 404 handler for API
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]', err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'An internal server error occurred.'
  });
});

module.exports = app;


