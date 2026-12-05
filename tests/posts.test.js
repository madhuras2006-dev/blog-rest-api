/**
 * Automated API tests using Node's built-in test runner (no extra deps).
 * Run with: npm test
 */
process.env.NODE_ENV = 'test';
const os = require('os');
const path = require('path');
const fs = require('fs');
process.env.DATA_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'blog-')), 'posts.json');

const test = require('node:test');
const assert = require('node:assert');
const app = require('../app');

let server, base;
test.before(async () => {
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

const call = async (method, url, body) => {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json() };
};

const sample = { title: 'Hello', content: 'First post', author: 'Asha', category: 'Tech' };

test('POST /posts creates a post (201)', async () => {
  const { status, json } = await call('POST', '/posts', sample);
  assert.strictEqual(status, 201);
  assert.strictEqual(json.data.id, 1);
  assert.ok(json.data.createdAt);
});

test('POST /posts rejects missing fields (400)', async () => {
  const { status, json } = await call('POST', '/posts', { title: 'x' });
  assert.strictEqual(status, 400);
  assert.ok(json.errors.length >= 3);
});

test('POST /posts rejects malformed JSON (400)', async () => {
  const res = await fetch(base + '/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
  assert.strictEqual(res.status, 400);
});

test('GET /posts returns list with pagination', async () => {
  const { status, json } = await call('GET', '/posts');
  assert.strictEqual(status, 200);
  assert.strictEqual(json.pagination.total, 1);
});

test('GET /posts filters by category and search', async () => {
  await call('POST', '/posts', { ...sample, title: 'Cooking', category: 'Food' });
  assert.strictEqual((await call('GET', '/posts?category=food')).json.count, 1);
  assert.strictEqual((await call('GET', '/posts?search=cook')).json.count, 1);
  assert.strictEqual((await call('GET', '/posts?limit=1&page=2')).json.count, 1);
});

test('GET /posts/:id returns post, 404 when missing, 400 when invalid', async () => {
  assert.strictEqual((await call('GET', '/posts/1')).status, 200);
  assert.strictEqual((await call('GET', '/posts/999')).status, 404);
  assert.strictEqual((await call('GET', '/posts/abc')).status, 400);
});

test('PUT /posts/:id updates fields, keeps id and createdAt', async () => {
  const before = (await call('GET', '/posts/1')).json.data;
  const { status, json } = await call('PUT', '/posts/1', { title: 'Updated' });
  assert.strictEqual(status, 200);
  assert.strictEqual(json.data.title, 'Updated');
  assert.strictEqual(json.data.createdAt, before.createdAt);
  assert.strictEqual((await call('PUT', '/posts/1', {})).status, 400);
  assert.strictEqual((await call('PUT', '/posts/999', { title: 'x' })).status, 404);
});

test('DELETE /posts/:id deletes then 404s', async () => {
  assert.strictEqual((await call('DELETE', '/posts/1')).status, 200);
  assert.strictEqual((await call('DELETE', '/posts/1')).status, 404);
});

test('Unknown route returns 404 JSON', async () => {
  assert.strictEqual((await call('GET', '/nope')).status, 404);
});
