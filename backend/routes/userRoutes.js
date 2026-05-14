const express = require('express');
const { updateProfilePic, updateProfile, getGuides, getUsers, approveGuide, getUserById, getUserByEmail } = require('../controllers/userController.js');
const { upload } = require('../config/cloudinary.js');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware.js');

const router = express.Router();

router.put('/profile-pic', verifyToken, upload.single('image'), updateProfilePic);
router.put('/profile', verifyToken, updateProfile);
router.put('/:id/approve', verifyToken, verifyAdmin, approveGuide);
router.get('/guides', getGuides);
router.get('/by-email', verifyToken, verifyAdmin, getUserByEmail);
router.get('/:id', getUserById);
router.get('/', getUsers);

module.exports = router;
