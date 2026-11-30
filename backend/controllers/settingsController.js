const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const liveUpdates = require('../services/liveUpdates');

let fallbackData = null;
try {
  fallbackData = require('../data/catalogue_fallback.json');
} catch (_) {
  fallbackData = { website_settings: [] };
}

exports.getPublicSettings = async (req, res) => {
  try {
    let rows = [];
    try {
      const [dbRows] = await pool.query('SELECT setting_key, setting_value FROM website_settings');
      rows = dbRows;
    } catch (dbErr) {
      console.warn('[Settings Controller getPublicSettings] DB query failed, using fallback:', dbErr.message);
    }

    if (!rows || rows.length === 0) {
      rows = fallbackData.website_settings || [];
    }

    const settings = {};
    rows.forEach(r => {
      settings[r.setting_key] = r.setting_value;
    });

    return res.json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('[Settings Controller getPublicSettings] Error:', error);
    const settings = {};
    (fallbackData.website_settings || []).forEach(r => {
      settings[r.setting_key] = r.setting_value;
    });
    return res.json({ success: true, settings });
  }
};

exports.getAllSettings = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM website_settings ORDER BY setting_group ASC, id ASC');
    return res.json({
      success: true,
      settings: rows
    });
  } catch (error) {
    console.error('[Settings Controller getAllSettings] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve all settings.' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { settings } = req.body; // Key-value object or array

    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ success: false, message: 'Settings object required.' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      if (Array.isArray(settings)) {
        for (const item of settings) {
          if (item.setting_key && item.setting_value !== undefined) {
            await connection.query(
              `INSERT INTO website_settings (setting_key, setting_value)
               VALUES (?, ?)
               ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
              [item.setting_key, item.setting_value]
            );
          }
        }
      } else {
        for (const [key, value] of Object.entries(settings)) {
          await connection.query(
            `INSERT INTO website_settings (setting_key, setting_value)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
            [key, value]
          );
        }
      }

      await connection.commit();
    } catch (e) {
      await connection.rollback();
      throw e;
    } finally {
      connection.release();
    }

    liveUpdates.broadcast('settings', { action: 'update' });

    return res.json({
      success: true,
      message: 'Website settings updated successfully.'
    });
  } catch (error) {
    console.error('[Settings Controller updateSettings] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update settings.' });
  }
};

exports.uploadHeroImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Image file required.' });
    }

    const heroUrl = `/uploads/hero/${req.file.filename}`;

    await pool.query(
      `INSERT INTO website_settings (setting_key, setting_value, setting_group, description)
       VALUES ('hero_image', ?, 'hero', 'Homepage hero artwork image')
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [heroUrl]
    );

    liveUpdates.broadcast('settings', { action: 'hero_image', url: heroUrl });

    return res.json({
      success: true,
      message: 'Hero image uploaded and updated successfully.',
      imageUrl: heroUrl
    });
  } catch (error) {
    console.error('[Settings Controller uploadHeroImage] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to upload hero image.' });
  }
};

exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Logo file required.' });
    }

    const logoUrl = `/uploads/logo/${req.file.filename}`;

    await pool.query(
      `INSERT INTO website_settings (setting_key, setting_value, setting_group, description)
       VALUES ('website_logo', ?, 'general', 'Official website logo')
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [logoUrl]
    );

    liveUpdates.broadcast('settings', { action: 'website_logo', url: logoUrl });

    return res.json({
      success: true,
      message: 'Official logo uploaded and updated successfully.',
      logoUrl
    });
  } catch (error) {
    console.error('[Settings Controller uploadLogo] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to upload logo.' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [[artRow]] = await pool.query('SELECT COUNT(*) AS total_artworks FROM artworks');
    const [[exhRow]] = await pool.query('SELECT COUNT(*) AS total_exhibitions FROM exhibitions');
    const [[enqRow]] = await pool.query('SELECT COUNT(*) AS total_enquiries FROM contact_messages');
    const [[unreadRow]] = await pool.query('SELECT COUNT(*) AS unread_enquiries FROM contact_messages WHERE is_read = 0');

    // Recent 5 enquiries
    const [recentEnquiries] = await pool.query(`
      SELECT m.*, a.title AS artwork_title
      FROM contact_messages m
      LEFT JOIN artworks a ON m.artwork_id = a.id
      ORDER BY m.created_at DESC
      LIMIT 5
    `);

    // Category breakdown
    const [categoryCounts] = await pool.query(`
      SELECT c.name, COUNT(a.id) AS count
      FROM artwork_categories c
      LEFT JOIN artworks a ON c.id = a.category_id
      GROUP BY c.id
      ORDER BY count DESC
    `);

    return res.json({
      success: true,
      stats: {
        totalArtworks: artRow.total_artworks,
        totalExhibitions: exhRow.total_exhibitions,
        totalEnquiries: enqRow.total_enquiries,
        unreadEnquiries: unreadRow.unread_enquiries
      },
      recentEnquiries,
      categoryCounts
    });
  } catch (error) {
    console.error('[Settings Controller getDashboardStats] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve dashboard stats.' });
  }
};

