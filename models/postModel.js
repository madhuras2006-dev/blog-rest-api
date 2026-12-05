/**
 * Post Model - data access layer.
 * Persists blog posts to data/posts.json.
 * Writes are serialized through a promise queue so concurrent
 * requests cannot corrupt the file.
 */
const fs = require('fs/promises');
const path = require('path');

// DATA_FILE is read lazily so tests can point at a temp file
const dataFile = () => process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'posts.json');

let queue = Promise.resolve();

// Run tasks one at a time (simple mutex)
function enqueue(task) {
  const run = queue.then(task);
  queue = run.catch(() => {}); // keep the chain alive after errors
  return run;
}

async function readAll() {
  try {
    const raw = await fs.readFile(dataFile(), 'utf8');
    return raw.trim() ? JSON.parse(raw) : [];
  } catch (err) {
    if (err.code === 'ENOENT') return []; // file missing -> empty store
    throw err;
  }
}

async function writeAll(posts) {
  await fs.mkdir(path.dirname(dataFile()), { recursive: true });
  await fs.writeFile(dataFile(), JSON.stringify(posts, null, 2));
}

const PostModel = {
  findAll: () => readAll(),

  async findById(id) {
    const posts = await readAll();
    return posts.find((p) => p.id === id) || null;
  },

  create(data) {
    return enqueue(async () => {
      const posts = await readAll();
      const nextId = posts.length ? Math.max(...posts.map((p) => p.id)) + 1 : 1;
      const post = {
        id: nextId,
        title: data.title,
        content: data.content,
        author: data.author,
        category: data.category,
        createdAt: new Date().toISOString(),
      };
      posts.push(post);
      await writeAll(posts);
      return post;
    });
  },

  update(id, changes) {
    return enqueue(async () => {
      const posts = await readAll();
      const index = posts.findIndex((p) => p.id === id);
      if (index === -1) return null;
      posts[index] = {
        ...posts[index],
        ...changes,
        id: posts[index].id,                 // id is immutable
        createdAt: posts[index].createdAt,   // createdAt is immutable
        updatedAt: new Date().toISOString(),
      };
      await writeAll(posts);
      return posts[index];
    });
  },

  remove(id) {
    return enqueue(async () => {
      const posts = await readAll();
      const index = posts.findIndex((p) => p.id === id);
      if (index === -1) return null;
      const [deleted] = posts.splice(index, 1);
      await writeAll(posts);
      return deleted;
    });
  },
};

module.exports = PostModel;
