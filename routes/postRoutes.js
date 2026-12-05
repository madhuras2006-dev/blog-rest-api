/**
 * Post routes - mounted at /posts in app.js
 */
const express = require('express');
const controller = require('../controllers/postController');
const { validateId, validateCreate, validateUpdate } = require('../middleware/validatePost');

const router = express.Router();

router.route('/')
  .post(validateCreate, controller.createPost)
  .get(controller.getAllPosts);

router.route('/:id')
  .get(validateId, controller.getPostById)
  .put(validateId, validateUpdate, controller.updatePost)
  .delete(validateId, controller.deletePost);

module.exports = router;
