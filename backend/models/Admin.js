const pool = require('../config/db');

class Admin {
  static async findByUsernameOrEmail(identifier) {
    const [rows] = await pool.query(
      'SELECT * FROM admins WHERE username = ? OR email = ? LIMIT 1',
      [identifier, identifier]
    );
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, username, email, full_name, role, last_login, created_at FROM admins WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

  static async updatePassword(id, passwordHash) {
    const [res] = await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [passwordHash, id]);
    return res.affectedRows;
  }

  static async updateLastLogin(id) {
    const [res] = await pool.query('UPDATE admins SET last_login = NOW() WHERE id = ?', [id]);
    return res.affectedRows;
  }
}

module.exports = Admin;

