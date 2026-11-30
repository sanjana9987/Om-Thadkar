const pool = require('../config/db');

class Artwork {
  static async findAll({ category, year, isFeatured, isVisible, search, limit, offset } = {}) {
    let sql = `
      SELECT a.*, c.name AS category_name, c.slug AS category_slug
      FROM artworks a
      LEFT JOIN artwork_categories c ON a.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (isVisible !== undefined) {
      sql += ' AND a.is_visible = ?';
      params.push(isVisible ? 1 : 0);
    }

    if (category && category !== 'all') {
      if (!isNaN(category)) {
        sql += ' AND a.category_id = ?';
        params.push(parseInt(category, 10));
      } else {
        sql += ' AND c.slug = ?';
        params.push(category);
      }
    }

    if (year && year !== 'all') {
      sql += ' AND a.year = ?';
      params.push(parseInt(year, 10));
    }

    if (isFeatured !== undefined) {
      sql += ' AND a.is_featured = ?';
      params.push(isFeatured ? 1 : 0);
    }

    if (search) {
      sql += ' AND (a.title LIKE ? OR a.medium LIKE ? OR a.description LIKE ?)';
      const t = `%${search}%`;
      params.push(t, t, t);
    }

    sql += ' ORDER BY a.display_order ASC, a.year DESC, a.id DESC';

    if (limit) {
      sql += ' LIMIT ?';
      params.push(parseInt(limit, 10));
      if (offset) {
        sql += ' OFFSET ?';
        params.push(parseInt(offset, 10));
      }
    }

    const [rows] = await pool.query(sql, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      `SELECT a.*, c.name AS category_name, c.slug AS category_slug
       FROM artworks a
       LEFT JOIN artwork_categories c ON a.category_id = c.id
       WHERE a.id = ? OR a.slug = ? LIMIT 1`,
      [id, id]
    );
    return rows[0] || null;
  }

  static async create(data) {
    const { title, slug, dimensions, medium, year, category_id, image_url, description, display_order, is_featured, is_visible } = data;
    const [res] = await pool.query(
      `INSERT INTO artworks (title, slug, dimensions, medium, year, category_id, image_url, description, display_order, is_featured, is_visible)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, slug, dimensions, medium, year, category_id, image_url, description, display_order || 0, is_featured || 0, is_visible !== undefined ? is_visible : 1]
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
    const [res] = await pool.query(`UPDATE artworks SET ${fields.join(', ')} WHERE id = ?`, values);
    return res.affectedRows;
  }

  static async delete(id) {
    const [res] = await pool.query('DELETE FROM artworks WHERE id = ?', [id]);
    return res.affectedRows;
  }
}

module.exports = Artwork;

