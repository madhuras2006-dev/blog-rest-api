/**
 * Post Controller - request handling and business logic.
 * Each handler is wrapped so async errors reach the error middleware.
 */
const PostModel = require('../models/postModel');

// Wrap async handlers so thrown errors go to next()
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const notFoundMsg = (id) => ({ success: false, message: `Post with id ${id} not found` });

// POST /posts
exports.createPost = asyncHandler(async (req, res) => {
  const post = await PostModel.create(req.body);
  res.status(201).json({ success: true, message: 'Post created successfully', data: post });
});

// GET /posts?search=&category=&author=&page=&limit=&sort=
exports.getAllPosts = asyncHandler(async (req, res) => {
  let posts = await PostModel.findAll();
  const { search, category, author, sort } = req.query;

  // Filtering (case-insensitive)
  if (category) posts = posts.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
  if (author) posts = posts.filter((p) => p.author.toLowerCase() === String(author).toLowerCase());
  if (search) {
    const q = String(search).toLowerCase();
    posts = posts.filter(
      (p) => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q)
    );
  }

  // Sorting by created date (default newest first)
  posts.sort((a, b) => {
    const diff = new Date(a.createdAt) - new Date(b.createdAt);
    return sort === 'asc' ? diff : -diff;
  });

  // Pagination
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const total = posts.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const data = posts.slice((page - 1) * limit, page * limit);

  res.status(200).json({
    success: true,
    count: data.length,
    pagination: { total, page, limit, totalPages },
    data,
  });
});

// GET /posts/:id
exports.getPostById = asyncHandler(async (req, res) => {
  const post = await PostModel.findById(req.postId);
  if (!post) return res.status(404).json(notFoundMsg(req.postId));
  res.status(200).json({ success: true, data: post });
});

// PUT /posts/:id
exports.updatePost = asyncHandler(async (req, res) => {
  const post = await PostModel.update(req.postId, req.body);
  if (!post) return res.status(404).json(notFoundMsg(req.postId));
  res.status(200).json({ success: true, message: 'Post updated successfully', data: post });
});

// DELETE /posts/:id
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await PostModel.remove(req.postId);
  if (!post) return res.status(404).json(notFoundMsg(req.postId));
  res.status(200).json({ success: true, message: 'Post deleted successfully', data: post });
});
