const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

router.post('/login', authController.login);
router.get('/me', authenticateAdmin, authController.getMe);
router.post('/change-password', authenticateAdmin, authController.changePassword);

module.exports = router;

