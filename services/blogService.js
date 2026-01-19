const Blog = require('../model/blogModel');

const getBlog = async (userId) => {
  const blogs = await Blog.find({ createdBy: userId });
  return blogs;
};
const createBlog = async (body, userId) => {
  console.log('userId:', userId);
  const newBlog = await Blog.create({ ...body, createdBy: userId });
  return newBlog;
};
const uploadFile = async (file) => {
  // Logic to handle file upload
  // This could involve saving the file to a cloud storage service or local filesystem
  console.log('File uploaded:', file);
  return { success: true, message: 'File uploaded successfully' };
};

module.exports = {
  getBlog,
  createBlog,
  uploadFile,
};
