/**
 * Validation middleware for blog post input.
 */
const FIELDS = ['title', 'content', 'author', 'category'];
const MAX_LENGTH = { title: 150, author: 100, category: 50, content: 10000 };

// Validates and normalizes the :id route parameter
exports.validateId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ success: false, message: 'Post id must be a positive integer' });
  }
  req.postId = id;
  next();
};

function checkFields(body, requireAll) {
  const errors = [];
  const clean = {};

  for (const field of FIELDS) {
    const value = body[field];

    if (value === undefined) {
      if (requireAll) errors.push(`${field} is required`);
      continue;
    }
    if (typeof value !== 'string' || !value.trim()) {
      errors.push(`${field} must be a non-empty string`);
      continue;
    }
    if (value.trim().length > MAX_LENGTH[field]) {
      errors.push(`${field} must be at most ${MAX_LENGTH[field]} characters`);
      continue;
    }
    clean[field] = value.trim();
  }
  return { errors, clean };
}

function validate(req, res, next, requireAll) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ success: false, message: 'Request body must be a JSON object' });
  }
  const { errors, clean } = checkFields(req.body, requireAll);

  // PUT needs at least one updatable field
  if (!requireAll && Object.keys(clean).length === 0 && errors.length === 0) {
    errors.push(`Provide at least one of: ${FIELDS.join(', ')}`);
  }
  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }
  req.body = clean; // only whitelisted, trimmed fields continue
  next();
}

exports.validateCreate = (req, res, next) => validate(req, res, next, true);
exports.validateUpdate = (req, res, next) => validate(req, res, next, false);
