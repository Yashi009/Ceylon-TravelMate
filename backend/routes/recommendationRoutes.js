const express = require('express');
const router = express.Router();
const { 
    getRecommendations, 
    updateRecommendations, 
    addLocation, 
    updateLocation, 
    deleteLocation 
} = require('../controllers/recommendationController.js');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware.js');

// Public route for fetching all recommendations
router.get('/', getRecommendations);

// Admin bulk update (legacy/convenience)
router.put('/', verifyToken, verifyAdmin, updateRecommendations);

// Granular CRUD for admin
router.post('/', verifyToken, verifyAdmin, addLocation);
router.put('/:city', verifyToken, verifyAdmin, updateLocation);
router.delete('/:city', verifyToken, verifyAdmin, deleteLocation);

module.exports = router;

