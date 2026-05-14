const express = require('express');
const router = express.Router();
const { createBooking, getUserBookings, getGuideBookings, extendBooking, getAllBookings, assignGuideToBooking, deleteBooking } = require('../controllers/bookingController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware.js');

// All booking routes
router.post('/', verifyToken, createBooking);
router.get('/user/:userId', verifyToken, getUserBookings);
router.get('/guide/:guideId', verifyToken, getGuideBookings);
router.put('/extend/:bookingId', verifyToken, extendBooking);

// Protected admin-only routes
router.get('/', verifyToken, verifyAdmin, getAllBookings);
router.put('/:bookingId/guide', verifyToken, assignGuideToBooking);
router.delete('/:bookingId', verifyToken, verifyAdmin, deleteBooking);

module.exports = router;

