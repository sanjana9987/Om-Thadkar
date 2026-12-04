const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'om_thadkar_secret_2026';

async function authenticateAdmin(req, res, next) {
  try {
    // Check standard authorization header as well as Apache/LiteSpeed proxy headers
    const authHeader = req.headers.authorization
      || req.headers['x-admin-authorization']
      || req.headers['x-http-authorization']
      || req.headers['http_authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. No token provided.'
      });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token. Please log in again.'
      });
    }

    const [rows] = decoded.id
      ? await pool.query(
          'SELECT id, username, email, full_name, role FROM admins WHERE id = ?',
          [decoded.id]
        )
      : await pool.query(
          'SELECT id, username, email, full_name, role FROM admins WHERE username = ? LIMIT 1',
          [decoded.username || '']
        );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found or deactivated.'
      });
    }

    req.admin = rows[0];
    next();
  } catch (error) {
    console.error('[Auth Middleware] Error:', error);
    const isConnErr = error && (error.code === 'ECONNREFUSED' || error.code === 'PROTOCOL_CONNECTION_LOST' || error.code === 'ECONNRESET');
    return res.status(isConnErr ? 503 : 500).json({
      success: false,
      message: isConnErr
        ? 'Database service is unavailable (MySQL connection refused/lost). Please ensure MySQL is running.'
        : 'Server error during authentication verification.'
    });
  }
}

module.exports = { authenticateAdmin };

