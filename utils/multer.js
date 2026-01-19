const multer = require('multer');
const { ApiError } = require('./ApiError');
const httpStatus = require('http-status');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const filename = ` ${Date.now()}-${file.originalname} `;
    cb(null, filename);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const maxFileSize = 3 * 1024 * 1024; // 3 MB

    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
      return cb(
        new ApiError(httpStatus.BAD_REQUEST, 'Only image files are allowed'),
        false,
      );
    } else if (file.size > maxFileSize) {
      return cb(
        new ApiError(httpStatus.BAD_REQUEST, 'File should not exceed 3 MB'),
        false,
      );
    } else {
      cb(null, true);
    }
  },
});
module.exports = { upload };
