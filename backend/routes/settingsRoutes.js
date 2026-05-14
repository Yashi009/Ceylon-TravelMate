const express = require('express');
const router = express.Router();
const { getPricing, updatePricing } = require('../controllers/settingsController.js');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware.js');

// Public route to fetch pricing for booking calculations
router.get('/pricing', getPricing);

// Protected admin route to update global pricing
router.put('/pricing', verifyToken, verifyAdmin, updatePricing);

module.exports = router;
