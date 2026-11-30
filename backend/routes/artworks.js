const express = require('express');
const router = express.Router();
const artworkController = require('../controllers/artworkController');
const { authenticateAdmin } = require('../middleware/authMiddleware');
const { uploadArtwork } = require('../middleware/uploadMiddleware');

// Public endpoints
router.get('/', artworkController.getArtworks);
router.get('/categories', artworkController.getCategories);
router.get('/years', artworkController.getYears);
router.get('/:id', artworkController.getArtworkById);

// Admin-protected endpoints
router.post('/', authenticateAdmin, uploadArtwork.single('image'), artworkController.createArtwork);
router.put('/:id', authenticateAdmin, uploadArtwork.single('image'), artworkController.updateArtwork);
router.delete('/:id', authenticateAdmin, artworkController.deleteArtwork);
router.patch('/:id/visibility', authenticateAdmin, artworkController.toggleVisibility);
router.patch('/:id/featured', authenticateAdmin, artworkController.toggleFeatured);
router.post('/reorder', authenticateAdmin, artworkController.reorderArtworks);

// Category endpoints
router.post('/categories', authenticateAdmin, artworkController.createCategory);
router.put('/categories/:id', authenticateAdmin, artworkController.updateCategory);
router.delete('/categories/:id', authenticateAdmin, artworkController.deleteCategory);

module.exports = router;

