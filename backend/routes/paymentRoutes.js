const express = require('express');
const { createCheckoutSession, createExtensionSession } = require('../controllers/paymentController.js');
const { verifyToken } = require('../middleware/authMiddleware.js');

const router = express.Router();

router.post('/create-checkout-session', verifyToken, createCheckoutSession);
router.post('/create-extension-session', verifyToken, createExtensionSession);

module.exports = router;
