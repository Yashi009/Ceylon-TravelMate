
const rateLimit = require('express-rate-limit');
const sanitizeHtml = require('sanitize-html');

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

const sanitizeInput = (req, res, next) => {
  if (req.body.messages) {
    req.body.messages.forEach(message => {
      message.text = sanitizeHtml(message.text);
    });
  }
  next();
};

module.exports = {
  chatLimiter,
  sanitizeInput
};