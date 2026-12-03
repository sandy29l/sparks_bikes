const cloud = require('../utils/cloudinary');
const { HttpError, asyncHandler } = require('./error');

// Runs after multer. When Cloudinary is configured, uploads every file and stores its URL on file.cloudUrl.
// When it is not configured it does nothing, and the controller uses the local /uploads path instead.
module.exports = asyncHandler(async (req, res, next) => {
  if (!cloud.isConfigured() || !req.files?.length) return next();
  try {
    await Promise.all(
      req.files.map(async (f) => {
        f.cloudUrl = await cloud.uploadFile(f);
        delete f.buffer; // free the memory
      })
    );
  } catch (err) {
    console.error('Cloudinary upload failed:', err.message);
    throw new HttpError(502, `Image upload failed: ${err.message}`);
  }
  next();
});
