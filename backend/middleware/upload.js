const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const cloud = require('../utils/cloudinary');

// With Cloudinary configured, files are held in memory and then sent to Cloudinary (see middleware/cloudUpload.js).
// Without it (for example local development) they are saved to backend/uploads as before.
const storage = cloud.isConfigured()
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: path.join(__dirname, '..', 'uploads'),
      filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${path.extname(file.originalname).toLowerCase()}`),
    });

if (process.env.NODE_ENV === 'production' && !cloud.isConfigured()) {
  console.warn('WARNING: Cloudinary is not configured. Uploaded images are saved on local disk and will be lost when the host redeploys.');
}

module.exports = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp|avif)$/.test(file.mimetype)) return cb(null, true);
    cb(new Error('Only JPG, PNG, WEBP or AVIF images are allowed'));
  },
});
