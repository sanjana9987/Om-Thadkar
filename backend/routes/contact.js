const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

// Public enquiry submission
router.post('/', contactController.submitMessage);

// Admin-protected enquiry management
router.get('/', authenticateAdmin, contactController.getMessages);
router.get('/stats', authenticateAdmin, contactController.getStats);
router.get('/:id', authenticateAdmin, contactController.getMessageById);
router.patch('/:id/read', authenticateAdmin, contactController.markAsRead);
router.delete('/:id', authenticateAdmin, contactController.deleteMessage);

module.exports = router;

