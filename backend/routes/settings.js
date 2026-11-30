const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { authenticateAdmin } = require('../middleware/authMiddleware');
const { uploadHero, uploadLogo } = require('../middleware/uploadMiddleware');

// Public settings
router.get(['/', '/public'], settingsController.getPublicSettings);

// Admin-protected
router.get('/all', authenticateAdmin, settingsController.getAllSettings);
router.post('/update', authenticateAdmin, settingsController.updateSettings);
router.post('/upload-hero', authenticateAdmin, uploadHero.single('hero'), settingsController.uploadHeroImage);
router.post('/upload-logo', authenticateAdmin, uploadLogo.single('logo'), settingsController.uploadLogo);
router.get('/dashboard-stats', authenticateAdmin, settingsController.getDashboardStats);

module.exports = router;

