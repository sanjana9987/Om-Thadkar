const pool = require('../config/db');
const liveUpdates = require('../services/liveUpdates');

exports.submitMessage = async (req, res) => {
  try {
    const { name, email, phone, subject, message, artwork_id } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required fields.'
      });
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const artId = artwork_id && !isNaN(artwork_id) ? parseInt(artwork_id, 10) : null;

    const [result] = await pool.query(
      `INSERT INTO contact_messages (name, email, phone, subject, message, artwork_id, is_read)
       VALUES (?, ?, ?, ?, ?, ?, 0)`,
      [
        name.trim(),
        email.trim(),
        phone ? phone.trim() : null,
        subject ? subject.trim() : 'General Portfolio Enquiry',
        message.trim(),
        artId
      ]
    );

    liveUpdates.broadcast('enquiries', { action: 'create', id: result.insertId });

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been sent to Om Thadkar. We will get back to you shortly.',
      enquiryId: result.insertId
    });
  } catch (error) {
    console.error('[Contact Controller submitMessage] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit enquiry. Please try again or contact via phone/email directly.'
    });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { status, search } = req.query;

    let query = `
      SELECT m.*, a.title AS artwork_title, a.image_url AS artwork_image
      FROM contact_messages m
      LEFT JOIN artworks a ON m.artwork_id = a.id
      WHERE 1=1
    `;
    const params = [];

    if (status === 'unread') {
      query += ' AND m.is_read = 0';
    } else if (status === 'read') {
      query += ' AND m.is_read = 1';
    }

    if (search && search.trim() !== '') {
      query += ' AND (m.name LIKE ? OR m.email LIKE ? OR m.phone LIKE ? OR m.subject LIKE ? OR m.message LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term, term);
    }

    query += ' ORDER BY m.created_at DESC';

    const [rows] = await pool.query(query, params);

    // Also get unread count
    const [unreadCountRow] = await pool.query('SELECT COUNT(*) AS unread FROM contact_messages WHERE is_read = 0');
    const [totalCountRow] = await pool.query('SELECT COUNT(*) AS total FROM contact_messages');

    return res.json({
      success: true,
      total: totalCountRow[0].total,
      unread: unreadCountRow[0].unread,
      messages: rows
    });
  } catch (error) {
    console.error('[Contact Controller getMessages] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve messages.' });
  }
};

exports.getMessageById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT m.*, a.title AS artwork_title, a.image_url AS artwork_image, a.year AS artwork_year
       FROM contact_messages m
       LEFT JOIN artworks a ON m.artwork_id = a.id
       WHERE m.id = ? LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    return res.json({
      success: true,
      message: rows[0]
    });
  } catch (error) {
    console.error('[Contact Controller getMessageById] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve enquiry.' });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_read } = req.body;

    const readVal = is_read === 0 || is_read === '0' || is_read === false ? 0 : 1;

    await pool.query('UPDATE contact_messages SET is_read = ? WHERE id = ?', [readVal, id]);

    const [unreadCountRow] = await pool.query('SELECT COUNT(*) AS unread FROM contact_messages WHERE is_read = 0');
    const [totalCountRow] = await pool.query('SELECT COUNT(*) AS total FROM contact_messages');

    return res.json({
      success: true,
      message: `Enquiry marked as ${readVal ? 'read' : 'unread'}.`,
      is_read: readVal,
      unread: unreadCountRow[0].unread,
      total: totalCountRow[0].total
    });
  } catch (error) {
    console.error('[Contact Controller markAsRead] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update enquiry status.' });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);

    const [unreadCountRow] = await pool.query('SELECT COUNT(*) AS unread FROM contact_messages WHERE is_read = 0');
    const [totalCountRow] = await pool.query('SELECT COUNT(*) AS total FROM contact_messages');

    return res.json({
      success: true,
      message: 'Enquiry deleted successfully.',
      unread: unreadCountRow[0].unread,
      total: totalCountRow[0].total
    });
  } catch (error) {
    console.error('[Contact Controller deleteMessage] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete enquiry.' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [unread] = await pool.query('SELECT COUNT(*) AS count FROM contact_messages WHERE is_read = 0');
    const [total] = await pool.query('SELECT COUNT(*) AS count FROM contact_messages');
    return res.json({
      success: true,
      unread: unread[0].count,
      total: total[0].count
    });
  } catch (error) {
    console.error('[Contact Controller getStats] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to get stats.' });
  }
};

