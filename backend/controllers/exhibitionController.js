const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const liveUpdates = require('../services/liveUpdates');

// Pre-loaded high resilience exhibition fallback
let fallbackData = null;
try {
  fallbackData = require('../data/catalogue_fallback.json');
} catch (_) {
  fallbackData = { exhibition_categories: [], exhibitions: [] };
}

function getFallbackExhibitions(query = {}) {
  const { category, year, featured, search } = query;
  let items = [...(fallbackData.exhibitions || [])];
  const catMap = {};
  (fallbackData.exhibition_categories || []).forEach(c => { catMap[c.id] = c; });

  items = items.map(e => ({
    ...e,
    category_name: catMap[e.category_id]?.name || 'Exhibition',
    category_slug: catMap[e.category_id]?.slug || 'solo'
  }));

  if (category && category !== 'all') {
    if (!isNaN(category)) {
      items = items.filter(e => e.category_id === parseInt(category, 10));
    } else {
      items = items.filter(e => e.category_slug === category);
    }
  }

  if (year && year !== 'all') {
    items = items.filter(e => e.year && e.year.toString().includes(year.toString()));
  }

  if (featured === '1' || featured === 'true') {
    items = items.filter(e => e.is_featured === 1);
  }

  if (search && search.trim() !== '') {
    const q = search.trim().toLowerCase();
    items = items.filter(e =>
      (e.title && e.title.toLowerCase().includes(q)) ||
      (e.venue && e.venue.toLowerCase().includes(q)) ||
      (e.location && e.location.toLowerCase().includes(q)) ||
      (e.description && e.description.toLowerCase().includes(q))
    );
  }

  items.sort((a, b) => (a.display_order - b.display_order) || (a.id - b.id));
  return items;
}

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

// ================= PUBLIC EXHIBITIONS =================

exports.getExhibitions = async (req, res) => {
  try {
    const { category, year, featured, search, includeHidden } = req.query;

    let query = `
      SELECT e.*, c.name AS category_name, c.slug AS category_slug
      FROM exhibitions e
      LEFT JOIN exhibition_categories c ON e.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (!includeHidden) {
      query += ' AND e.is_visible = 1';
    }

    if (category && category !== 'all') {
      if (!isNaN(category)) {
        query += ' AND e.category_id = ?';
        params.push(parseInt(category, 10));
      } else {
        query += ' AND c.slug = ?';
        params.push(category);
      }
    }

    if (year && year !== 'all') {
      query += ' AND e.year LIKE ?';
      params.push(`%${year}%`);
    }

    if (featured === '1' || featured === 'true') {
      query += ' AND e.is_featured = 1';
    }

    if (search && search.trim() !== '') {
      query += ' AND (e.title LIKE ? OR e.venue LIKE ? OR e.location LIKE ? OR e.description LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    query += ' ORDER BY e.display_order ASC, e.id ASC';

    let rows = [];
    try {
      const [dbRows] = await pool.query(query, params);
      rows = dbRows;
    } catch (dbErr) {
      console.warn('[Exhibition Controller getExhibitions] DB query failed, using fallback:', dbErr.message);
    }

    if (!rows || rows.length === 0) {
      rows = getFallbackExhibitions(req.query);
    }

    return res.json({
      success: true,
      count: rows.length,
      exhibitions: rows
    });
  } catch (error) {
    console.error('[Exhibition Controller getExhibitions] Fallback activated due to error:', error);
    const rows = getFallbackExhibitions(req.query);
    return res.json({
      success: true,
      count: rows.length,
      exhibitions: rows
    });
  }
};

exports.getExhibitionById = async (req, res) => {
  try {
    const { id } = req.params;

    let exhibition = null;
    try {
      const [rows] = await pool.query(
        `SELECT e.*, c.name AS category_name, c.slug AS category_slug
         FROM exhibitions e
         LEFT JOIN exhibition_categories c ON e.category_id = c.id
         WHERE e.id = ? LIMIT 1`,
        [id]
      );
      if (rows && rows.length > 0) {
        exhibition = rows[0];
      }
    } catch (dbErr) {
      console.warn('[Exhibition Controller getExhibitionById] DB query failed, falling back:', dbErr.message);
    }

    if (!exhibition) {
      const all = getFallbackExhibitions({});
      exhibition = all.find(e => e.id.toString() === id.toString()) || null;
    }

    if (!exhibition) {
      return res.status(404).json({ success: false, message: 'Exhibition not found.' });
    }

    return res.json({
      success: true,
      exhibition
    });
  } catch (error) {
    console.error('[Exhibition Controller getExhibitionById] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve exhibition.' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    let rows = [];
    try {
      const [dbRows] = await pool.query(`
        SELECT c.*, COUNT(e.id) AS exhibitions_count
        FROM exhibition_categories c
        LEFT JOIN exhibitions e ON c.id = e.category_id AND e.is_visible = 1
        GROUP BY c.id
        ORDER BY c.name ASC
      `);
      rows = dbRows;
    } catch (dbErr) {
      console.warn('[Exhibition Controller getCategories] DB query failed, using fallback:', dbErr.message);
    }

    if (!rows || rows.length === 0) {
      const allExhs = fallbackData.exhibitions || [];
      rows = (fallbackData.exhibition_categories || []).map(c => {
        const cnt = allExhs.filter(e => e.category_id === c.id).length;
        return { ...c, exhibitions_count: cnt };
      });
    }

    return res.json({
      success: true,
      categories: rows
    });
  } catch (error) {
    console.error('[Exhibition Controller getCategories] Error:', error);
    return res.json({
      success: true,
      categories: fallbackData.exhibition_categories || []
    });
  }
};

// ================= ADMIN EXHIBITIONS CRUD =================

exports.createExhibition = async (req, res) => {
  try {
    const { title, venue, location, event_date, year, category_id, description, is_featured, is_visible, display_order } = req.body;

    if (!title || !venue || !location || !event_date || !year) {
      return res.status(400).json({
        success: false,
        message: 'Title, venue, location, event date, and year are required.'
      });
    }

    let posterUrl = null;
    if (req.file) {
      posterUrl = `/uploads/exhibitions/${req.file.filename}`;
    }

    const orderVal = display_order ? parseInt(display_order, 10) : 0;
    const featuredVal = is_featured === '1' || is_featured === 1 || is_featured === true || is_featured === 'true' ? 1 : 0;
    const visibleVal = is_visible === '0' || is_visible === 0 || is_visible === false || is_visible === 'false' ? 0 : 1;
    const catId = category_id && !isNaN(category_id) ? parseInt(category_id, 10) : null;

    const [result] = await pool.query(
      `INSERT INTO exhibitions (title, venue, location, event_date, year, category_id, poster_url, description, is_featured, is_visible, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title.trim(), venue.trim(), location.trim(), event_date.trim(), year.trim(), catId, posterUrl, description || '', featuredVal, visibleVal, orderVal]
    );

    liveUpdates.broadcast('exhibitions', { action: 'create', id: result.insertId });

    return res.status(201).json({
      success: true,
      message: 'Exhibition created successfully.',
      exhibitionId: result.insertId,
      posterUrl
    });
  } catch (error) {
    console.error('[Exhibition Controller createExhibition] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create exhibition.' });
  }
};

exports.updateExhibition = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, venue, location, event_date, year, category_id, description, is_featured, is_visible, display_order } = req.body;

    const [existing] = await pool.query('SELECT * FROM exhibitions WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Exhibition not found.' });
    }
    const current = existing[0];

    let posterUrl = current.poster_url;
    if (req.file) {
      posterUrl = `/uploads/exhibitions/${req.file.filename}`;
      if (current.poster_url && current.poster_url.startsWith('/uploads/exhibitions/')) {
        const oldP = path.join(__dirname, '..', current.poster_url);
        if (fs.existsSync(oldP)) {
          try { fs.unlinkSync(oldP); } catch (e) {}
        }
      }
    }

    const updatedTitle = title ? title.trim() : current.title;
    const updatedVenue = venue ? venue.trim() : current.venue;
    const updatedLocation = location ? location.trim() : current.location;
    const updatedDate = event_date ? event_date.trim() : current.event_date;
    const updatedYear = year ? year.trim() : current.year;
    const updatedCatId = category_id !== undefined && category_id !== '' ? parseInt(category_id, 10) : current.category_id;
    const updatedDesc = description !== undefined ? description : current.description;
    const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) : current.display_order;
    const updatedFeatured = is_featured !== undefined ? (is_featured === '1' || is_featured === 1 || is_featured === true || is_featured === 'true' ? 1 : 0) : 0;
    const updatedVisible = is_visible !== undefined ? (is_visible === '1' || is_visible === 1 || is_visible === true || is_visible === 'true' ? 1 : 0) : 1;

    await pool.query(
      `UPDATE exhibitions
       SET title = ?, venue = ?, location = ?, event_date = ?, year = ?, category_id = ?, poster_url = ?, description = ?, is_featured = ?, is_visible = ?, display_order = ?
       WHERE id = ?`,
      [updatedTitle, updatedVenue, updatedLocation, updatedDate, updatedYear, updatedCatId, posterUrl, updatedDesc, updatedFeatured, updatedVisible, updatedOrder, id]
    );

    liveUpdates.broadcast('exhibitions', { action: 'update', id, title: updatedTitle });

    return res.json({
      success: true,
      message: 'Exhibition updated successfully.',
      exhibition: { id, title: updatedTitle, poster_url: posterUrl }
    });
  } catch (error) {
    console.error('[Exhibition Controller updateExhibition] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update exhibition.' });
  }
};

exports.deleteExhibition = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT poster_url FROM exhibitions WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Exhibition not found.' });
    }

    const { poster_url } = rows[0];
    await pool.query('DELETE FROM exhibitions WHERE id = ?', [id]);

    liveUpdates.broadcast('exhibitions', { action: 'delete', id });

    if (poster_url && poster_url.startsWith('/uploads/exhibitions/')) {
      const p = path.join(__dirname, '..', poster_url);
      if (fs.existsSync(p)) {
        try { fs.unlinkSync(p); } catch (e) {}
      }
    }

    return res.json({ success: true, message: 'Exhibition deleted successfully.' });
  } catch (error) {
    console.error('[Exhibition Controller deleteExhibition] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete exhibition.' });
  }
};

exports.toggleVisibility = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT is_visible FROM exhibitions WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Exhibition not found.' });
    }

    const newVisibility = rows[0].is_visible ? 0 : 1;
    await pool.query('UPDATE exhibitions SET is_visible = ? WHERE id = ?', [newVisibility, id]);

    liveUpdates.broadcast('exhibitions', { action: 'visibility', id, is_visible: newVisibility });

    return res.json({
      success: true,
      message: `Exhibition visibility updated to ${newVisibility ? 'visible' : 'hidden'}.`,
      is_visible: newVisibility
    });
  } catch (error) {
    console.error('[Exhibition Controller toggleVisibility] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to toggle visibility.' });
  }
};

exports.toggleFeatured = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT is_featured FROM exhibitions WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Exhibition not found.' });
    }

    const newFeatured = rows[0].is_featured ? 0 : 1;
    await pool.query('UPDATE exhibitions SET is_featured = ? WHERE id = ?', [newFeatured, id]);

    liveUpdates.broadcast('exhibitions', { action: 'featured', id, is_featured: newFeatured });

    return res.json({
      success: true,
      message: `Exhibition homepage featured status updated to ${newFeatured ? 'featured' : 'standard'}.`,
      is_featured: newFeatured
    });
  } catch (error) {
    console.error('[Exhibition Controller toggleFeatured] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to toggle featured status.' });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }
    const slug = slugify(name);
    const [resRow] = await pool.query('INSERT INTO exhibition_categories (name, slug) VALUES (?, ?)', [name.trim(), slug]);
    return res.status(201).json({ success: true, message: 'Category added.', categoryId: resRow.insertId, slug });
  } catch (error) {
    console.error('[Exhibition Controller createCategory] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
};

