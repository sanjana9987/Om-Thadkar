const pool = require('../config/db');

class Contact {
  static async create(data) {
    const { name, email, phone, subject, message, artwork_id } = data;
    const [res] = await pool.query(
      `INSERT INTO contact_messages (name, email, phone, subject, message, artwork_id, is_read)
       VALUES (?, ?, ?, ?, ?, ?, 0)`,
      [name, email, phone || null, subject || 'General Inquiry', message, artwork_id || null]
    );
    return res.insertId;
  }

  static async findAll({ status, search } = {}) {
    let sql = `
      SELECT m.*, a.title AS artwork_title, a.image_url AS artwork_image
      FROM contact_messages m
      LEFT JOIN artworks a ON m.artwork_id = a.id
      WHERE 1=1
    `;
    const params = [];

    if (status === 'unread') {
      sql += ' AND m.is_read = 0';
    } else if (status === 'read') {
      sql += ' AND m.is_read = 1';
    }

    if (search) {
      sql += ' AND (m.name LIKE ? OR m.email LIKE ? OR m.phone LIKE ? OR m.subject LIKE ? OR m.message LIKE ?)';
      const t = `%${search}%`;
      params.push(t, t, t, t, t);
    }

    sql += ' ORDER BY m.created_at DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      `SELECT m.*, a.title AS artwork_title, a.image_url AS artwork_image
       FROM contact_messages m
       LEFT JOIN artworks a ON m.artwork_id = a.id
       WHERE m.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  static async updateReadStatus(id, isRead) {
    const [res] = await pool.query('UPDATE contact_messages SET is_read = ? WHERE id = ?', [isRead ? 1 : 0, id]);
    return res.affectedRows;
  }

  static async delete(id) {
    const [res] = await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);
    return res.affectedRows;
  }
}

module.exports = Contact;

