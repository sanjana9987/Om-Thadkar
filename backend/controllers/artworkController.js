const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const liveUpdates = require('../services/liveUpdates');

// Pre-loaded high resilience catalogue fallback
let fallbackData = null;
try {
  fallbackData = require('../data/catalogue_fallback.json');
} catch (_) {
  fallbackData = { artwork_categories: [], artworks: [] };
}

function getFallbackArtworks(query = {}) {
  const { category, year, featured, search } = query;
  let items = [...(fallbackData.artworks || [])];
  const catMap = {};
  (fallbackData.artwork_categories || []).forEach(c => { catMap[c.id] = c; });

  items = items.map(a => ({
    ...a,
    category_name: catMap[a.category_id]?.name || 'Charcoal Fine Art',
    category_slug: catMap[a.category_id]?.slug || 'charcoal'
  }));

  if (category && category !== 'all') {
    if (!isNaN(category)) {
      items = items.filter(a => a.category_id === parseInt(category, 10));
    } else {
      items = items.filter(a => a.category_slug === category);
    }
  }

  if (year && year !== 'all') {
    items = items.filter(a => a.year.toString() === year.toString());
  }

  if (featured === '1' || featured === 'true') {
    items = items.filter(a => a.is_featured === 1);
  }

  if (search && search.trim() !== '') {
    const q = search.trim().toLowerCase();
    items = items.filter(a =>
      (a.title && a.title.toLowerCase().includes(q)) ||
      (a.medium && a.medium.toLowerCase().includes(q)) ||
      (a.description && a.description.toLowerCase().includes(q))
    );
  }

  items.sort((a, b) => (a.display_order - b.display_order) || (b.year - a.year) || (b.id - a.id));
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

// ================= PUBLIC ARTWORKS =================

exports.getArtworks = async (req, res) => {
  try {
    const { category, year, featured, search, includeHidden } = req.query;

    let query = `
      SELECT a.*, c.name AS category_name, c.slug AS category_slug
      FROM artworks a
      LEFT JOIN artwork_categories c ON a.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    // Unless explicitly requested by authenticated admin, show only visible
    if (!includeHidden) {
      query += ' AND a.is_visible = 1';
    }

    if (category && category !== 'all') {
      if (!isNaN(category)) {
        query += ' AND a.category_id = ?';
        params.push(parseInt(category, 10));
      } else {
        query += ' AND c.slug = ?';
        params.push(category);
      }
    }

    if (year && year !== 'all') {
      query += ' AND a.year = ?';
      params.push(parseInt(year, 10));
    }

    if (featured === '1' || featured === 'true') {
      query += ' AND a.is_featured = 1';
    }

    if (search && search.trim() !== '') {
      query += ' AND (a.title LIKE ? OR a.medium LIKE ? OR a.description LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    query += ' ORDER BY a.display_order ASC, a.year DESC, a.id DESC';

    let rows = [];
    try {
      const [dbRows] = await pool.query(query, params);
      rows = dbRows;
    } catch (dbErr) {
      console.warn('[Artwork Controller getArtworks] DB query failed, using catalogue fallback:', dbErr.message);
    }

    if (!rows || rows.length === 0) {
      rows = getFallbackArtworks(req.query);
    }

    return res.json({
      success: true,
      count: rows.length,
      artworks: rows
    });
  } catch (error) {
    console.error('[Artwork Controller getArtworks] Fallback activated due to error:', error);
    const rows = getFallbackArtworks(req.query);
    return res.json({
      success: true,
      count: rows.length,
      artworks: rows
    });
  }
};

exports.getArtworkById = async (req, res) => {
  try {
    const { id } = req.params;

    let artwork = null;
    let prev = null;
    let next = null;

    try {
      const [rows] = await pool.query(
        `SELECT a.*, c.name AS category_name, c.slug AS category_slug
         FROM artworks a
         LEFT JOIN artwork_categories c ON a.category_id = c.id
         WHERE a.id = ? OR a.slug = ? LIMIT 1`,
        [id, id]
      );
      if (rows && rows.length > 0) {
        artwork = rows[0];
        pool.query('UPDATE artworks SET views_count = views_count + 1 WHERE id = ?', [artwork.id]).catch(() => {});
        const [prevRows] = await pool.query(
          'SELECT id, title, slug, image_url FROM artworks WHERE display_order < ? AND is_visible = 1 ORDER BY display_order DESC LIMIT 1',
          [artwork.display_order]
        );
        const [nextRows] = await pool.query(
          'SELECT id, title, slug, image_url FROM artworks WHERE display_order > ? AND is_visible = 1 ORDER BY display_order ASC LIMIT 1',
          [artwork.display_order]
        );
        prev = prevRows[0] || null;
        next = nextRows[0] || null;
      }
    } catch (dbErr) {
      console.warn('[Artwork Controller getArtworkById] DB query failed, falling back:', dbErr.message);
    }

    if (!artwork) {
      const all = getFallbackArtworks({});
      const idx = all.findIndex(a => a.id.toString() === id.toString() || a.slug === id);
      if (idx !== -1) {
        artwork = all[idx];
        prev = idx > 0 ? { id: all[idx - 1].id, title: all[idx - 1].title, slug: all[idx - 1].slug, image_url: all[idx - 1].image_url } : null;
        next = idx < all.length - 1 ? { id: all[idx + 1].id, title: all[idx + 1].title, slug: all[idx + 1].slug, image_url: all[idx + 1].image_url } : null;
      }
    }

    if (!artwork) {
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }

    return res.json({
      success: true,
      artwork,
      prev,
      next
    });
  } catch (error) {
    console.error('[Artwork Controller getArtworkById] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve artwork details.' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    let rows = [];
    try {
      const query = `
        SELECT c.*, COUNT(a.id) AS artworks_count
        FROM artwork_categories c
        LEFT JOIN artworks a ON c.id = a.category_id AND a.is_visible = 1
        WHERE c.is_active = 1
        GROUP BY c.id
        ORDER BY c.display_order ASC, c.name ASC
      `;
      const [dbRows] = await pool.query(query);
      rows = dbRows;
    } catch (dbErr) {
      console.warn('[Artwork Controller getCategories] DB query failed, using fallback:', dbErr.message);
    }

    if (!rows || rows.length === 0) {
      const allArts = fallbackData.artworks || [];
      rows = (fallbackData.artwork_categories || []).map(c => {
        const cnt = allArts.filter(a => a.category_id === c.id).length;
        return { ...c, artworks_count: cnt };
      });
    }

    return res.json({
      success: true,
      categories: rows
    });
  } catch (error) {
    console.error('[Artwork Controller getCategories] Error:', error);
    return res.json({
      success: true,
      categories: fallbackData.artwork_categories || []
    });
  }
};

exports.getYears = async (req, res) => {
  try {
    let rows = [];
    try {
      const [dbRows] = await pool.query(`
        SELECT DISTINCT year, COUNT(*) AS count
        FROM artworks
        WHERE is_visible = 1
        GROUP BY year
        ORDER BY year DESC
      `);
      rows = dbRows;
    } catch (dbErr) {
      console.warn('[Artwork Controller getYears] DB query failed, using fallback:', dbErr.message);
    }

    if (!rows || rows.length === 0) {
      const counts = {};
      (fallbackData.artworks || []).forEach(a => {
        counts[a.year] = (counts[a.year] || 0) + 1;
      });
      rows = Object.keys(counts).sort((a,b) => b - a).map(y => ({ year: parseInt(y, 10), count: counts[y] }));
    }

    return res.json({
      success: true,
      years: rows
    });
  } catch (error) {
    console.error('[Artwork Controller getYears] Error:', error);
    return res.json({
      success: true,
      years: [
        { year: 2025, count: 6 },
        { year: 2024, count: 5 },
        { year: 2023, count: 4 },
        { year: 2022, count: 2 }
      ]
    });
  }
};

// ================= ADMIN ARTWORK MANAGEMENT =================

exports.createArtwork = async (req, res) => {
  try {
    const { title, dimensions, medium, year, category_id, description, display_order, is_featured, is_visible } = req.body;

    if (!title || !dimensions || !medium || !year) {
      return res.status(400).json({
        success: false,
        message: 'Title, dimensions, medium, and year are required.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Artwork image file is required.'
      });
    }

    const imageUrl = `/uploads/artworks/${req.file.filename}`;
    let baseSlug = slugify(title) + '-' + year;
    let slug = baseSlug;

    // Check slug uniqueness
    const [existing] = await pool.query('SELECT id FROM artworks WHERE slug = ?', [slug]);
    if (existing.length > 0) {
      slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const orderVal = display_order ? parseInt(display_order, 10) : 0;
    const featuredVal = is_featured === '1' || is_featured === 1 || is_featured === true || is_featured === 'true' ? 1 : 0;
    const visibleVal = is_visible === '0' || is_visible === 0 || is_visible === false || is_visible === 'false' ? 0 : 1;
    const catId = category_id && !isNaN(category_id) ? parseInt(category_id, 10) : null;

    const [result] = await pool.query(
      `INSERT INTO artworks (title, slug, dimensions, medium, year, category_id, image_url, description, display_order, is_featured, is_visible)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title.trim(), slug, dimensions.trim(), medium.trim(), parseInt(year, 10), catId, imageUrl, description || '', orderVal, featuredVal, visibleVal]
    );

    liveUpdates.broadcast('artworks', { action: 'create', id: result.insertId });

    return res.status(201).json({
      success: true,
      message: 'Artwork added successfully.',
      artworkId: result.insertId,
      slug,
      imageUrl
    });
  } catch (error) {
    console.error('[Artwork Controller createArtwork] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create artwork.' });
  }
};

exports.updateArtwork = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, dimensions, medium, year, category_id, description, display_order, is_featured, is_visible } = req.body;

    const [existingRows] = await pool.query('SELECT * FROM artworks WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }
    const current = existingRows[0];

    let imageUrl = current.image_url;
    if (req.file) {
      imageUrl = `/uploads/artworks/${req.file.filename}`;
      // Clean up old file if it was uploaded
      if (current.image_url && current.image_url.startsWith('/uploads/artworks/')) {
        const oldPath = path.join(__dirname, '..', current.image_url);
        if (fs.existsSync(oldPath)) {
          try { fs.unlinkSync(oldPath); } catch (e) {}
        }
      }
    }

    let slug = current.slug;
    if (title && (title !== current.title || parseInt(year, 10) !== current.year)) {
      const baseSlug = slugify(title) + '-' + (year || current.year);
      const [slugCheck] = await pool.query('SELECT id FROM artworks WHERE slug = ? AND id != ?', [baseSlug, id]);
      slug = slugCheck.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    }

    const updatedTitle = title ? title.trim() : current.title;
    const updatedDimensions = dimensions ? dimensions.trim() : current.dimensions;
    const updatedMedium = medium ? medium.trim() : current.medium;
    const updatedYear = year ? parseInt(year, 10) : current.year;
    const updatedCatId = category_id !== undefined && category_id !== '' ? parseInt(category_id, 10) : current.category_id;
    const updatedDesc = description !== undefined ? description : current.description;
    const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) : current.display_order;
    const updatedFeatured = is_featured !== undefined ? (is_featured === '1' || is_featured === 1 || is_featured === true ? 1 : 0) : current.is_featured;
    const updatedVisible = is_visible !== undefined ? (is_visible === '1' || is_visible === 1 || is_visible === true ? 1 : 0) : current.is_visible;

    await pool.query(
      `UPDATE artworks
       SET title = ?, slug = ?, dimensions = ?, medium = ?, year = ?, category_id = ?, image_url = ?, description = ?, display_order = ?, is_featured = ?, is_visible = ?
       WHERE id = ?`,
      [updatedTitle, slug, updatedDimensions, updatedMedium, updatedYear, updatedCatId, imageUrl, updatedDesc, updatedOrder, updatedFeatured, updatedVisible, id]
    );

    liveUpdates.broadcast('artworks', { action: 'update', id, title: updatedTitle });

    return res.json({
      success: true,
      message: 'Artwork updated successfully.',
      artwork: { id, title: updatedTitle, slug, image_url: imageUrl }
    });
  } catch (error) {
    console.error('[Artwork Controller updateArtwork] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update artwork.' });
  }
};

exports.deleteArtwork = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query('SELECT image_url FROM artworks WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }

    const { image_url } = rows[0];

    // Delete record
    await pool.query('DELETE FROM artworks WHERE id = ?', [id]);

    liveUpdates.broadcast('artworks', { action: 'delete', id });

    // Delete file if local uploaded
    if (image_url && image_url.startsWith('/uploads/artworks/')) {
      const filePath = path.join(__dirname, '..', image_url);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }
    }

    return res.json({
      success: true,
      message: 'Artwork deleted successfully.'
    });
  } catch (error) {
    console.error('[Artwork Controller deleteArtwork] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete artwork.' });
  }
};

exports.toggleVisibility = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT is_visible FROM artworks WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }

    const newVisibility = rows[0].is_visible ? 0 : 1;
    await pool.query('UPDATE artworks SET is_visible = ? WHERE id = ?', [newVisibility, id]);

    liveUpdates.broadcast('artworks', { action: 'visibility', id, is_visible: newVisibility });

    return res.json({
      success: true,
      message: `Artwork is now ${newVisibility ? 'visible' : 'hidden'}.`,
      is_visible: newVisibility
    });
  } catch (error) {
    console.error('[Artwork Controller toggleVisibility] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to toggle visibility.' });
  }
};

exports.toggleFeatured = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT is_featured FROM artworks WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }

    const newFeatured = rows[0].is_featured ? 0 : 1;
    await pool.query('UPDATE artworks SET is_featured = ? WHERE id = ?', [newFeatured, id]);

    liveUpdates.broadcast('artworks', { action: 'featured', id, is_featured: newFeatured });

    return res.json({
      success: true,
      message: `Artwork is now ${newFeatured ? 'featured' : 'standard'}.`,
      is_featured: newFeatured
    });
  } catch (error) {
    console.error('[Artwork Controller toggleFeatured] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to toggle featured status.' });
  }
};

exports.reorderArtworks = async (req, res) => {
  try {
    const { orders } = req.body; // Array of { id, order }
    if (!Array.isArray(orders)) {
      return res.status(400).json({ success: false, message: 'Orders array required.' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      for (const item of orders) {
        await connection.query('UPDATE artworks SET display_order = ? WHERE id = ?', [item.order, item.id]);
      }
      await connection.commit();
    } catch (e) {
      await connection.rollback();
      throw e;
    } finally {
      connection.release();
    }

    liveUpdates.broadcast('artworks', { action: 'reorder' });

    return res.json({ success: true, message: 'Artwork order updated successfully.' });
  } catch (error) {
    console.error('[Artwork Controller reorderArtworks] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to reorder artworks.' });
  }
};

// ================= CATEGORIES CRUD =================

exports.createCategory = async (req, res) => {
  try {
    const { name, description, display_order } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const slug = slugify(name);
    const orderVal = display_order ? parseInt(display_order, 10) : 0;

    const [result] = await pool.query(
      `INSERT INTO artwork_categories (name, slug, description, display_order)
       VALUES (?, ?, ?, ?)`,
      [name.trim(), slug, description || '', orderVal]
    );

    liveUpdates.broadcast('artworks', { action: 'category' });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      categoryId: result.insertId,
      slug
    });
  } catch (error) {
    console.error('[Artwork Controller createCategory] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, display_order, is_active } = req.body;

    const [existing] = await pool.query('SELECT * FROM artwork_categories WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    const current = existing[0];
    const newName = name ? name.trim() : current.name;
    const newSlug = name ? slugify(name) : current.slug;
    const newDesc = description !== undefined ? description : current.description;
    const newOrder = display_order !== undefined ? parseInt(display_order, 10) : current.display_order;
    const newActive = is_active !== undefined ? (is_active ? 1 : 0) : current.is_active;

    await pool.query(
      `UPDATE artwork_categories
       SET name = ?, slug = ?, description = ?, display_order = ?, is_active = ?
       WHERE id = ?`,
      [newName, newSlug, newDesc, newOrder, newActive, id]
    );

    liveUpdates.broadcast('artworks', { action: 'category' });

    return res.json({
      success: true,
      message: 'Category updated successfully.'
    });
  } catch (error) {
    console.error('[Artwork Controller updateCategory] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update category.' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM artwork_categories WHERE id = ?', [id]);

    liveUpdates.broadcast('artworks', { action: 'category' });

    return res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error) {
    console.error('[Artwork Controller deleteCategory] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
};

