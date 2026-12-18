# Backend layout

- `server.js` starts the API and exports app/pool for tests.
- `app.js` configures the middleware and mounts the routes.
- `routes/` maps HTTP paths to controller functions.
- `controllers/` contains request handling, database operations, and business rules.
- `middleware/` handles authentication, account roles and errors.
- `utils/` contains validation, password and receipt helpers.
- `db.js` creates the PostgreSQL connection pool.

Example: POST `/api/v1/receipts/intake` runs the receipt route, authentication and warehouse-role checks, then the intake controller.

Existing API paths and intended behaviour have been preserved; database integration still needs testing.
