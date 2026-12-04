const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'om_thadkar_secret_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

async function ensureDbConnected(res) {
  await pool.getConnection().then(c => c.release()).catch(() => {});
  if (pool.isFallback || pool.driver === 'json_fallback') {
    res.status(503).json({
      success: false,
      message: `Live database is disconnected (${pool.lastError || 'MySQL connection failed'}). Please verify DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME in cPanel .env.`
    });
    return false;
  }
  return true;
}

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.'
      });
    }

    if (!(await ensureDbConnected(res))) return;

    const [rows] = await pool.query(
      'SELECT * FROM admins WHERE username = ? OR email = ? LIMIT 1',
      [username.trim(), username.trim()]
    );

    if (rows.length === 0) {
      // Check if admins table is completely empty (e.g. freshly imported schema on cPanel)
      try {
        const [countRows] = await pool.query('SELECT COUNT(*) AS count FROM admins');
        const adminCount = countRows[0] ? countRows[0].count : 0;
        if (adminCount === 0) {
          const defaultUser = process.env.ADMIN_DEFAULT_USER || 'admin';
          const defaultPass = process.env.ADMIN_DEFAULT_PASS || 'admin123';
          const defaultEmail = process.env.ADMIN_DEFAULT_EMAIL || 'info@omthadkarart.com';

          if (username.trim() === defaultUser && password === defaultPass) {
            const hash = await bcrypt.hash(defaultPass, 10);
            const [result] = await pool.query(
              'INSERT INTO admins (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)',
              [defaultUser, defaultEmail, hash, 'Om Thadkar', 'admin']
            );
            const newAdmin = {
              id: result.insertId,
              username: defaultUser,
              email: defaultEmail,
              full_name: 'Om Thadkar',
              role: 'admin'
            };
            const token = jwt.sign(
              { id: newAdmin.id, username: newAdmin.username, role: newAdmin.role },
              JWT_SECRET,
              { expiresIn: JWT_EXPIRES_IN }
            );
            return res.json({
              success: true,
              message: 'Default admin initialized. Login successful.',
              token,
              admin: newAdmin
            });
          }
        }
      } catch (e) {
        console.warn('[Auth Controller] Auto-init check error:', e.message);
      }

      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your username or password.'
      });
    }

    const admin = rows[0];
    if (!admin.password_hash || typeof admin.password_hash !== 'string') {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your username or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your username or password.'
      });
    }

    // Update last login (wrapped in try/catch so write-permission issues never block login)
    try {
      await pool.query('UPDATE admins SET last_login = NOW() WHERE id = ?', [admin.id]);
    } catch (updateErr) {
      console.warn('[Auth Controller] Could not update last_login (non-fatal):', updateErr.message);
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('[Auth Controller Login] Error:', error);
    let msg = 'Internal server error while logging in.';
    if (error.code === 'ER_NO_SUCH_TABLE') {
      msg = 'Database error: "admins" table not found. Please import database/cpanel_database.sql.';
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ECONNREFUSED') {
      msg = 'Database error: connection failed. Please verify DB credentials in .env.';
    }
    return res.status(500).json({
      success: false,
      message: msg
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    return res.json({
      success: true,
      admin: req.admin
    });
  } catch (error) {
    console.error('[Auth Controller getMe] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Both current password and new password are required.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    if (!(await ensureDbConnected(res))) return;

    const [rows] = await pool.query('SELECT password_hash FROM admins WHERE id = ?', [req.admin.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [newHash, req.admin.id]);

    return res.json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch (error) {
    console.error('[Auth Controller changePassword] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

