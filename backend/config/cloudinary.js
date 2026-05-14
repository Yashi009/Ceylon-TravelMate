const dotenv = require('dotenv');
dotenv.config();
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const profileStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'travelmate_profiles',
        allowed_formats: ['jpg', 'png', 'jpeg']
    }
});

const packageStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'travelmate_packages',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp']
    }
});

const upload = multer({ storage: profileStorage });
const uploadPackageImage = multer({ storage: packageStorage });

module.exports = { cloudinary, upload, uploadPackageImage };
