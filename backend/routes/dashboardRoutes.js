const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController.js');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware.js');

// Protected admin-only route for dashboard analytics
router.get('/stats', verifyToken, verifyAdmin, getDashboardStats);

module.exports = router;
