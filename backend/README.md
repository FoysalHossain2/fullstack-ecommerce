# ShopSphere API (TypeScript)

Modular-monolith Express 5 + MongoDB backend following the ShopSphere engineering guide.

## Run

```bash
cp .env.sample .env     # set MONGODB_URI (replica set required for transactions) and JWT_ACCESS_SECRET
npm install
npm run dev             # tsx watch src/index.ts
npm run typecheck && npm test
npm run build && npm start
```

Or run the API plus a single-node MongoDB replica set in containers:

```bash
docker compose up --build   # API on :4000, MongoDB on :27017
```

## Layout

```
src/
  config/       env + logger
  controllers/  HTTP request/response handling
  db/           MongoDB connection lifecycle
  jobs/         background/scheduled work
  middlewares/  auth, validation, rate limits, error handling
  models/       Mongoose schemas
  routes/       Express routers
  schemas/      Zod request schemas
  scripts/      one-off maintenance scripts
  services/     business logic + payment provider contract
  tests/        vitest suites
  types/        ambient/shared types
  utils/        errors, response helpers, DTO mappers, slugify
  app.ts        express app factory
  constants.ts  shared constants
  index.ts      process entrypoint (connect DB, listen, graceful shutdown)
```

## Implemented

- Foundation: validated env, pino logging + request IDs, Helmet, CORS allowlist, rate limits, health endpoints, graceful shutdown
- Auth: argon2id, short-lived JWT access token, rotating opaque refresh token (hashed in DB, HttpOnly cookie, reuse detection)
- Catalog: product CRUD (admin), allowlisted sort, pagination, soft delete
- Orders: server-side pricing, transactional stock reservation, idempotency key, immutable item snapshots, ownership checks
- Payments: `PaymentProvider` interface only (adapters for SSLCOMMERZ/bKash/Stripe are next)

## Next (per guide sprints)

Categories, cart, coupons, payment adapters + webhooks, admin order transitions (`ORDER_TRANSITIONS` is ready), OpenAPI spec, integration tests on a MongoDB replica set.
