const catchAsync = require('../utils/catchAsync');
const { blogService } = require('../services');
const httpStatus = require('http-status');
const { ApiError } = require('../utils/ApiError');

const getBlog = catchAsync(async (req, res) => {
  const blogs = await blogService.getBlog(req.user.id);
  res.status(httpStatus.OK).json(blogs);
});
const createBlog = catchAsync(async (req, res) => {
  console.log('req.user.id:', req.user.id);
  const data = await blogService.createBlog(req.body, req.user.id);
  res
    .status(httpStatus.CREATED)
    .send({ success: true, message: 'Blog created successfully', data });
});

const uploadFile = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'File is required');
  }
  res.status(httpStatus.OK).json({ filePath: `/uploads/${req.file.filename}` });
});

module.exports = {
  getBlog,
  createBlog,
  uploadFile,
};
