const express = require('express');
const { blogController } = require('../controller');
const { blogValidation } = require('../validations');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const { upload } = require('../utils/multer');
const router = express.Router();

/**
 * @openapi
 * '/blog':
 *  post:
 *     tags:
 *     - Blog
 *     summary: Create a new blog post
 *     description: Endpoint to create a new blog post
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 description: The title of the blog post
 *               description:
 *                 type: string
 *                 description: The description of the blog post
 *     responses:
 *       201:
 *         description: Blog post created successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 *  get:
 *     tags:
 *     - Blog
 *     summary: Get all blog posts
 *     description: Retrieve a list of all blog posts
 *     responses:
 *       200:
 *         description: Successful response with list of blog posts
 *       500:
 *         description: Server error
 */

/**
 * @openapi
 * '/blog/upload-image':
 *  post:
 *     tags:
 *     - Blog
 *     summary: Upload an image for a blog post
 *     description: Endpoint to upload an image for a blog post
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 */

router.post(
  '/blog',
  auth,
  validate(blogValidation.createBlogSchema),
  blogController.createBlog,
);

router.get('/blog', auth, blogController.getBlog);

router.post(
  '/blog/upload-image',
  auth,
  upload.single('image'),
  blogController.uploadFile,
);

module.exports = router;
