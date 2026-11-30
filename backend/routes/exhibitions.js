const express = require('express');
const router = express.Router();
const exhibitionController = require('../controllers/exhibitionController');
const { authenticateAdmin } = require('../middleware/authMiddleware');
const { uploadExhibition } = require('../middleware/uploadMiddleware');

// Public endpoints
router.get('/', exhibitionController.getExhibitions);
router.get('/categories', exhibitionController.getCategories);
router.get('/:id', exhibitionController.getExhibitionById);

// Admin-protected endpoints
router.post('/', authenticateAdmin, uploadExhibition.single('poster'), exhibitionController.createExhibition);
router.put('/:id', authenticateAdmin, uploadExhibition.single('poster'), exhibitionController.updateExhibition);
router.delete('/:id', authenticateAdmin, exhibitionController.deleteExhibition);
router.patch('/:id/visibility', authenticateAdmin, exhibitionController.toggleVisibility);
router.patch('/:id/featured', authenticateAdmin, exhibitionController.toggleFeatured);
router.post('/categories', authenticateAdmin, exhibitionController.createCategory);

module.exports = router;

