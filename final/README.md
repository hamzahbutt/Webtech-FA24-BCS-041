# Assignment 4 - A Real Backend: API, Database, and Login
Name: Hamzah
Roll No: FA24-BCS-041
Course: Web Technologies (CSC336)

Same reference site as Assignment 2 (Outfitters).

## What is implemented
- Express REST API with MongoDB (`server/`, see `server/README.md` to run it)
- Products loaded from the database through `GET /api/products` and `GET /api/products/:id`
- Register and login with hashed passwords and JWT authentication
- `POST /api/orders` (login required) saves an order tied to the logged-in user
- Custom middleware: request logger and auth check
- Frontend calls the API with `fetch`: shop, product page, login, register, cart, checkout

## How to run
1. Start the backend (see `server/README.md`).
2. Open `index.html` with VS Code Live Server.
