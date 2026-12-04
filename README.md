# Roiser — E-Commerce Storefront

A full-stack fashion storefront: a React + Vite single-page storefront backed by an
Express 5 / MongoDB API (backend package name `shopsphere-api`).

The frontend renders the marketing site (hero, category strips, spotlight, lookbook,
trending grid) and a shop experience with filtering, sorting, grid/list views, quick
view and pagination. The Women (`/women`) and Men (`/men`) routes reuse that shop
experience against audience-scoped product slices.

## Tech stack

| Layer    | Stack                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS v4, React Router 7, TanStack Query 5, Framer Motion, react-hook-form |
| Backend  | Node.js 20+, Express 5, TypeScript, MongoDB + Mongoose 8, Zod, JWT + argon2, pino, Cloudinary                  |
| Tooling  | tsx, Vitest + Supertest, Prettier, Docker (optional)                                                             |

## Repository layout

```
.
├── backend/                 Express API (see backend/README.md for the module map)
│   ├── src/
│   │   ├── config/          validated env, logger
│   │   ├── controllers/     HTTP handling
│   │   ├── data/            seed catalogue (products.json)
│   │   ├── middlewares/     auth, validation, rate limits, uploads, error handling
│   │   ├── models/          Mongoose schemas
│   │   ├── routes/          Express routers (/api/v1/...)
│   │   ├── schemas/         Zod request schemas
│   │   ├── scripts/         seedProducts.ts
│   │   ├── services/        business logic
│   │   └── utils/           errors, DTO mappers, response helpers
│   └── docker-compose.yml   API + single-node MongoDB replica set
└── frontend/
    └── src/
        ├── api/             content + shop data layer (TanStack Query, API mappers)
        ├── app/             router and providers
        ├── components/      common, header, footer, home sections, shop
        ├── hooks/           shop filters, content queries, scroll helpers
        ├── layouts/         SiteLayout (header/footer shell)
        ├── lib/             formatting and audience scoping helpers
        ├── pages/           HomePage, ShopPage, WomenPage, MenPage, NotFoundPage
        ├── styles/          global CSS (theme tokens consumed by Tailwind utilities)
        └── assets/          bundled imagery
```

## Prerequisites

- Node.js >= 20 (backend `engines`)
- MongoDB — must be a **replica set** (transactions); MongoDB Atlas works, or use the
  bundled Docker Compose setup
- npm

## Getting started

### 1. Backend

```bash
cd backend
cp .env.sample .env        # PowerShell: Copy-Item .env.sample .env
npm install
npm run seed               # inserts/updates products from src/data/products.json
npm run dev                # tsx watch src/index.ts  → http://localhost:4000
```

Set `MONGODB_URI` and `JWT_ACCESS_SECRET` in `.env` before starting. Cloudinary
credentials are only needed for the image upload endpoint.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                # Vite dev server → http://localhost:5173
```

The dev server proxies `/api` to `http://localhost:4000` (see `vite.config.ts`), so run
the API alongside it — no absolute URLs or extra env vars are required.

### 3. Docker (API + database only)

```bash
cd backend
docker compose up --build  # API on :4000, MongoDB (replica set rs0) on :27017
```

## Scripts

Backend (`backend/`):

| Script              | Purpose                                        |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Watch mode API server                          |
| `npm run build`     | Compile TypeScript to `dist/`                  |
| `npm start`         | Run the compiled API                           |
| `npm run typecheck` | Type check without emitting                    |
| `npm test`          | Vitest suites                                  |
| `npm run seed`      | Upsert catalogue products by slug              |
| `npm run format`    | Prettier write (`format:check` to verify only) |

Frontend (`frontend/`):

| Script              | Purpose                              |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Vite dev server with HMR             |
| `npm run build`     | Type check + production build        |
| `npm run typecheck` | Type check without building          |
| `npm run preview`   | Serve the production build locally   |

> If PowerShell blocks npm scripts (`npm.ps1 cannot be loaded`), either allow scripts with
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` or call `npm.cmd` instead of `npm`.

## Pages

| Route    | Description                                                                                     |
| -------- | ----------------------------------------------------------------------------------------------- |
| `/`      | Marketing home: hero slider, category strip, spotlight, lookbook, trending products             |
| `/shop`  | Full catalogue with sidebar filters, sort, grid/list toggle, quick view, pagination             |
| `/women` | Catalogue scoped to women's pieces (plus unisex), with its own banner and price bounds          |
| `/men`   | Catalogue scoped to men's pieces (plus unisex), with its own banner and price bounds            |
| `*`      | Not-found page                                                                                  |

## API overview

Base path: `/api/v1`. Health checks live at `/health/live` and `/health/ready`.

| Method | Path                        | Access | Notes                                                            |
| ------ | --------------------------- | ------ | ---------------------------------------------------------------- |
| POST   | `/auth/register`            | Public | Rate limited                                                     |
| POST   | `/auth/login`               | Public | Rate limited                                                     |
| POST   | `/auth/refresh`             | Cookie | Rotating refresh token (HttpOnly cookie)                         |
| POST   | `/auth/logout`              | Public | Clears refresh cookie                                            |
| GET    | `/auth/me`                  | Auth   | Current user                                                     |
| GET    | `/products`                 | Public | Paginated list; filters: `category`, `audience`, `brand`, `color`, `size`, `minPrice`, `maxPrice`, `inStock`, `search`, `sort` |
| GET    | `/products/:slug`           | Public | Single product                                                   |
| POST   | `/products`                 | Admin  | Create                                                           |
| PATCH  | `/products/:id`             | Admin  | Partial update                                                   |
| DELETE | `/products/:id`             | Admin  | Soft delete (`isActive = false`)                                 |
| POST   | `/orders`                   | Auth   | Server-side pricing, transactional stock, idempotency key        |
| GET    | `/orders`, `/orders/:id`    | Auth   | Owner-scoped order history/detail                                |
| POST   | `/uploads/images`           | Admin  | Multipart (`images`, up to 5 × 5 MB) → Cloudinary URLs           |

### Product audience

Every product carries an `audience` field: `women`, `men` or `unisex` (default `unisex`).
`GET /products?audience=women` returns women's and unisex pieces (same for `men`). The
frontend fetches the catalogue once and scopes it per page in
`frontend/src/lib/shopAudience.ts`; page banners live in `frontend/src/api/content/shop.ts`.

## Configuration

Backend reads configuration from `backend/.env` (see `.env.sample`):

`NODE_ENV`, `PORT`, `MONGODB_URI`, `CLIENT_ORIGINS`, `JWT_ACCESS_SECRET`, `JWT_ISSUER`,
`JWT_AUDIENCE`, `ACCESS_TOKEN_TTL_SECONDS`, `REFRESH_TOKEN_TTL_DAYS`, `COOKIE_SAMESITE`,
`LOG_LEVEL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`,
`CLOUDINARY_UPLOAD_FOLDER`.

Never commit `.env` files — the root `.gitignore` excludes them.

## Notes and known issues

- Seeded product images point at placeholder Cloudinary URLs that do not resolve, so product
  cards render without photos until real image URLs are seeded or uploaded via
  `POST /api/v1/uploads/images`.
- The API requires a replica set because order creation uses MongoDB transactions.
