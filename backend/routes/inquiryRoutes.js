const express = require('express');
const router = express.Router();
const { createInquiry, getInquiries, updateInquiry, getUserInquiries } = require('../controllers/inquiryController.js');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware.js');

// Public route to submit inquiries
router.post('/', createInquiry);

// Protected admin route to view all inquiries
router.get('/', verifyToken, verifyAdmin, getInquiries);

// User-specific route to view their own inquiries
router.get('/user', verifyToken, getUserInquiries);

// Admin/User route to update inquiries (traveler can close, admin can quote)
router.put('/:id', verifyToken, updateInquiry);

module.exports = router;
