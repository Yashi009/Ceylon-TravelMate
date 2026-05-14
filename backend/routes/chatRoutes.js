const express = require('express');
const router = express.Router();
const { handleChat, sendMessage, getMessages, markAsRead } = require('../controllers/chatController');
const { chatLimiter, sanitizeInput } = require('../middleware/securityMiddleware');

router.post('/', [chatLimiter, sanitizeInput], handleChat);
router.post('/messages', [chatLimiter, sanitizeInput], sendMessage);
router.get('/messages/:bookingId', getMessages);
router.post('/read/:bookingId', markAsRead);

module.exports = router;

