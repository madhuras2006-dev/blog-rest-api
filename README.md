# Blog REST API

A RESTful Blog API built with **Node.js** and **Express.js** that supports full CRUD operations on blog posts, with input validation, centralized error handling, and JSON file storage. Includes bonus pagination, search and filtering.

## Table of Contents
- [Project Overview](#project-overview)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Installation Steps](#installation-steps)
- [API Endpoints](#api-endpoints)
- [Validation Rules](#validation-rules)
- [Testing Instructions](#testing-instructions)

## Project Overview
Users can create, read, update, and delete blog posts through a JSON API. Each post contains:

| Field | Description |
|-------|-------------|
| `id` | Auto-generated unique integer |
| `title` | Post title (required, max 150 chars) |
| `content` | Post body (required, max 10,000 chars) |
| `author` | Author name (required, max 100 chars) |
| `category` | Category (required, max 50 chars) |
| `createdAt` | ISO timestamp, set automatically |
| `updatedAt` | ISO timestamp, set on update |

Concepts demonstrated: REST design, Express routing, middleware, request/response handling, error handling, HTTP status codes, JSON handling.

## Technologies Used
- Node.js (v18+)
- Express.js
- JSON file storage (`data/posts.json`) via `fs/promises`
- Nodemon (development)
- Node built-in test runner (automated tests)
- Postman / Thunder Client / Insomnia (manual testing)

## Project Structure
```
blog-rest-api/
├── app.js                    # Express app, middleware and route mounting
├── server.js                 # Starts the server
├── routes/postRoutes.js      # Route definitions
├── controllers/postController.js  # Request handlers (CRUD logic)
├── middleware/
│   ├── validatePost.js       # Input and id validation
│   ├── errorHandler.js       # 404 + centralized error handler
│   └── logger.js             # Request logger
├── models/postModel.js       # Data access layer (JSON file)
├── data/posts.json           # Data store
├── tests/posts.test.js       # Automated API tests
├── postman/                  # Importable Postman collection
└── package.json
```

## Installation Steps
```bash
git clone <your-repo-url>
cd blog-rest-api
npm install
npm start          # or: npm run dev  (auto-reload)
```
The server runs at `http://localhost:3000`. Set a custom port with `PORT=4000 npm start`.

## API Endpoints

| Method | Endpoint | Description | Success |
|--------|----------|-------------|---------|
| POST | `/posts` | Create a new post | 201 |
| GET | `/posts` | Get all posts | 200 |
| GET | `/posts/:id` | Get one post | 200 |
| PUT | `/posts/:id` | Update a post (any of title, content, author, category) | 200 |
| DELETE | `/posts/:id` | Delete a post | 200 |

### POST /posts
Request body:
```json
{
  "title": "Getting Started with Express",
  "content": "Express is a minimal web framework for Node.js.",
  "author": "Asha",
  "category": "Tech"
}
```
Response `201 Created`:
```json
{
  "success": true,
  "message": "Post created successfully",
  "data": {
    "id": 1,
    "title": "Getting Started with Express",
    "content": "Express is a minimal web framework for Node.js.",
    "author": "Asha",
    "category": "Tech",
    "createdAt": "2026-01-01T10:00:00.000Z"
  }
}
```

### GET /posts
Optional query parameters:

| Param | Example | Description |
|-------|---------|-------------|
| `search` | `?search=express` | Match in title or content |
| `category` | `?category=tech` | Filter by category (case-insensitive) |
| `author` | `?author=asha` | Filter by author (case-insensitive) |
| `sort` | `?sort=asc` | Sort by created date (`desc` default) |
| `page` | `?page=2` | Page number (default 1) |
| `limit` | `?limit=5` | Posts per page (default 10, max 100) |

Response `200 OK`:
```json
{
  "success": true,
  "count": 1,
  "pagination": { "total": 1, "page": 1, "limit": 10, "totalPages": 1 },
  "data": [ { "id": 1, "title": "...", "...": "..." } ]
}
```

### PUT /posts/:id
Send only the fields to change, for example `{ "title": "New title" }`. `id` and `createdAt` cannot be modified.

### Error responses
| Status | When |
|--------|------|
| 400 | Validation failed, invalid id, or malformed JSON |
| 404 | Post or route not found |
| 413 | Request body too large |
| 500 | Unexpected server error |

Example `400`:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["content is required", "author is required", "category is required"]
}
```

## Validation Rules
- `title`, `content`, `author`, `category` must be non-empty strings (whitespace is trimmed) within their length limits.
- On create, all four fields are required.
- On update, at least one field must be provided.
- `:id` must be a positive integer.
- Unknown fields in the body are ignored.

## Testing Instructions

### Automated tests
```bash
npm test
```
Runs 9 tests against a temporary data file, so your real data is untouched.

### Manual testing (Postman / Thunder Client / Insomnia)
1. Start the server with `npm start`.
2. Import `postman/Blog-API.postman_collection.json` into Postman (Insomnia can import it as well).
3. Run each request in order: Create, Get All, Get One, Update, Delete.
4. Try the error cases: a missing post (404), an empty body (400), and an invalid id such as `/posts/abc` (400).

### Quick test with curl
```bash
curl -X POST http://localhost:3000/posts -H "Content-Type: application/json" \
  -d '{"title":"Hello","content":"My first post","author":"Asha","category":"Tech"}'
curl http://localhost:3000/posts
curl http://localhost:3000/posts/1
curl -X PUT http://localhost:3000/posts/1 -H "Content-Type: application/json" -d '{"title":"Updated"}'
curl -X DELETE http://localhost:3000/posts/1
```

## Possible Improvements
MongoDB integration, JWT authentication, Swagger documentation, and deployment on Render or Railway.

## License
MIT
