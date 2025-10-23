# LastMileTracker Backend

This is a Node.js + Express backend for the LastMileTracker mobile app.

Requirements:
- Node.js (18+ recommended)
- MongoDB (local or Atlas)

Setup

1. Copy .env.example to .env and set values (MONGO_URI, JWT_SECRET)
2. Install dependencies:

```bash
npm install
```

3. Start server in development:

```bash
npm run dev
```

API

- POST /api/auth/register { name, email, password, role? }
- POST /api/auth/login { email, password }
- GET /api/auth/me (Bearer token)
- GET /api/orders/code/:code (public for tracking)
- GET /api/orders (protected)
- GET /api/orders/id/:id (protected)
- POST /api/orders (create sample order)
- PATCH /api/orders/:id/status (protected)
