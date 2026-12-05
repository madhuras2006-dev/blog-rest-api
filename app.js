/**
 * Express app setup (kept separate from server.js so it can be tested).
 */
const express = require('express');
const logger = require('./middleware/logger');
const postRoutes = require('./routes/postRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json({ limit: '100kb' })); // parse JSON bodies
if (process.env.NODE_ENV !== 'test') app.use(logger);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Blog REST API is running', endpoints: '/posts' });
});

app.use('/posts', postRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
