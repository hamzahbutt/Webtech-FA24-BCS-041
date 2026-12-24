# Outfitters server (Assignment 4)

Node.js + Express REST API connected to **MongoDB** (using Mongoose).

## What you need installed
- Node.js (v18 or newer)
- MongoDB running on your computer (MongoDB Community Server + Compass)

## How to run
1. Open a terminal in this `server/` folder.
2. `npm install`
3. Copy `.env.example` to `.env` and set `JWT_SECRET` to any long random text.
4. `npm run setup`  (adds the 8 products to the database)
5. `npm start`      (API runs at http://localhost:3000/api)

## Database it expects
MongoDB at `mongodb://127.0.0.1:27017`, database name `outfitters` (created automatically).
Collections: `products`, `users`, `orders` (see `models/`).

## Endpoints
| Method | URL | Auth | Success | Errors |
|---|---|---|---|---|
| GET  | /api/products      | no  | 200 | |
| GET  | /api/products/:id  | no  | 200 | 400 bad id, 404 not found |
| POST | /api/auth/register | no  | 201 | 400 invalid data, 409 email taken |
| POST | /api/auth/login    | no  | 200 | 400 missing data, 401 wrong email/password |
| POST | /api/orders        | yes | 201 | 400 invalid order, 401 not logged in |
| GET  | /api/orders        | yes | 200 | 401 not logged in |

## Security notes
- Passwords are hashed with bcrypt before saving (plain passwords are never stored).
- Login returns a JWT; protected routes need the header `Authorization: Bearer <token>`.
- Order prices are read from the database, never trusted from the browser.

## Middleware
- `middleware/logger.js`: logs every request (method, url, status, time)
- `middleware/auth.js`: checks the JWT on protected routes
