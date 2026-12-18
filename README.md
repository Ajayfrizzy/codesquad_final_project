# AgroVault — Grain Warehouse & Exchange

CodeSquad final project: React/Vite/Tailwind client, Express API, PostgreSQL.

## Local setup

Prerequisites: Node.js compatible with Vite 8, npm, PostgreSQL.

1. Create database: `createdb agrovault` (or use pgAdmin).
2. Run schema: `psql -d agrovault -f backend/schema.sql`.
3. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `WAREHOUSE_EMAIL`, `WAREHOUSE_PASSWORD`, `FRONTEND_ORIGIN`. Never commit .env.
4. In `backend` run `npm install`, `node seed-manager.js`, and `npm run dev`.
5. In repository root run `npm install` then `npm run dev`. If needed set `VITE_API_URL=http://localhost:5000/api/v1` in a local root `.env`.
6. Sign in using the warehouse credentials from your backend .env. Issue a receipt with a supported commodity and valid weights, then list it for sale with a price.
7. Register a buyer via the Sign in page. Sign in as the buyer, purchase a listed batch, and check My Purchases.

## API

- GET /api/v1/health, /warehouse, /commodities
- POST /api/v1/auth/register, /auth/login, /auth/logout; GET /auth/me
- POST /api/v1/receipts/intake (warehouse); GET /receipts/:id, /receipts/available
- PATCH /api/v1/receipts/:id/list (warehouse)
- POST /api/v1/sales/purchase, GET /api/v1/sales/history (buyer)

Protected routes require `Authorization: Bearer <token>`. Buyer registration cannot create warehouse accounts. Seed the manager locally.

## Business rules

Net tonnes = (gross kg − tare kg) / 1000. Grade A ≤ 13% moisture, Grade B > 13% and ≤ 15%, reject > 15%. Foreign matter is recorded but does not affect grading under the supplied rubric. Warehouse receipts start UNLISTED and require pricing before appearing on the marketplace. Transactions lock the receipt row, validate stock, record a sale, and decrement stock atomically. A sold-out receipt transitions to SOLD.

## Academic scope and limitations

- This is a learning/demo application, **not** a regulated negotiable electronic warehouse receipt platform or payment processor.
- The QR element is explicitly a placeholder; printing is supported.
- Checkout records a purchase, not money movement.
- Credentials are for local demonstration; deploy only over TLS, with additional session management, rate limiting, and security review.
- Lockfiles must be refreshed by running `npm install` in root and backend after adding dependencies; commit the updated lockfiles before using `npm ci`.
- Verify all flows locally; no CI or integration test run is asserted by this README.
