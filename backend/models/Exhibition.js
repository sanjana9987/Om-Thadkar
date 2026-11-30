const pool = require('../config/db');

class Exhibition {
  static async findAll({ category, year, isFeatured, isVisible, search } = {}) {
    let sql = `
      SELECT e.*, c.name AS category_name, c.slug AS category_slug
      FROM exhibitions e
      LEFT JOIN exhibition_categories c ON e.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (isVisible !== undefined) {
      sql += ' AND e.is_visible = ?';
      params.push(isVisible ? 1 : 0);
    }

    if (category && category !== 'all') {
      if (!isNaN(category)) {
        sql += ' AND e.category_id = ?';
        params.push(parseInt(category, 10));
      } else {
        sql += ' AND c.slug = ?';
        params.push(category);
      }
    }

    if (year && year !== 'all') {
      sql += ' AND e.year LIKE ?';
      params.push(`%${year}%`);
    }

    if (isFeatured !== undefined) {
      sql += ' AND e.is_featured = ?';
      params.push(isFeatured ? 1 : 0);
    }

    if (search) {
      sql += ' AND (e.title LIKE ? OR e.venue LIKE ? OR e.location LIKE ? OR e.description LIKE ?)';
      const t = `%${search}%`;
      params.push(t, t, t, t);
    }

    sql += ' ORDER BY e.display_order ASC, e.id ASC';

    const [rows] = await pool.query(sql, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      `SELECT e.*, c.name AS category_name, c.slug AS category_slug
       FROM exhibitions e
       LEFT JOIN exhibition_categories c ON e.category_id = c.id
       WHERE e.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  static async create(data) {
    const { title, venue, location, event_date, year, category_id, poster_url, description, is_featured, is_visible, display_order } = data;
    const [res] = await pool.query(
      `INSERT INTO exhibitions (title, venue, location, event_date, year, category_id, poster_url, description, is_featured, is_visible, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, venue, location, event_date, year, category_id, poster_url, description, is_featured || 0, is_visible !== undefined ? is_visible : 1, display_order || 0]
    );
    return res.insertId;
  }

  static async update(id, data) {
    const fields = [];
    const values = [];
    for (const [key, val] of Object.entries(data)) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
    values.push(id);
    const [res] = await pool.query(`UPDATE exhibitions SET ${fields.join(', ')} WHERE id = ?`, values);
    return res.affectedRows;
  }

  static async delete(id) {
    const [res] = await pool.query('DELETE FROM exhibitions WHERE id = ?', [id]);
    return res.affectedRows;
  }
}

module.exports = Exhibition;

