# Implementation Checklist (build order)

Follow in this order. Each step should be a working checkpoint before moving to the next.

## Phase 0 — Setup
- [ ] Create a `/server` folder at the project root (keep frontend and backend in the same repo unless
      told otherwise) with its own `package.json`.
- [ ] Install backend deps: `express`, `mysql2`, an ORM (`prisma` or `sequelize`), `jsonwebtoken`,
      `bcrypt`, `cors`, `dotenv`, a validation lib (`zod`), `multer` (image uploads), `express-rate-limit`.
- [ ] Create local MySQL database named `grover`.
- [ ] Create `server/.env` with `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=grover`,
      `JWT_SECRET`, `PORT`.
- [ ] Add `server/.env` to `.gitignore`.

## Phase 1 — Remove old API (see `02-remove-old-api.md`)
- [ ] Strip `src/services/api.ts` of the Stitchd integration.
- [ ] Remove/replace all imports of the old `fetchCategories`/`fetchProducts`/`Category`/`Product`.
- [ ] Delete root scratch files `Stitchd_APIs_By_Category.txt`, `refined app.tsx code.txt` once no
      longer needed for reference.

## Phase 2 — Database (see `03-database-schema.md`)
- [ ] Define ORM models/migrations for: `admins`, `categories`, `products`, `product_sub_categories`,
      `product_images`, `product_colors`, `product_sizes`, `enquiries`, `orders`.
- [ ] Run migrations against `grover`.
- [ ] Write a seed script: one admin user (hashed password), a handful of categories, 1–2 sample
      products using the field values already visible in `DetailPage.tsx` as reference content.

## Phase 3 — Backend core (see `04-backend-api-spec.md`, `05-auth-and-security.md`)
- [ ] Express app skeleton: CORS, JSON body parsing, error-handling middleware, `/api/v1` router.
- [ ] Auth: `POST /admin/login`, JWT issuing, auth middleware for `/admin/*` routes, `GET /admin/me`.
- [ ] Public: `GET /categories`, `GET /categories/:slug`, `GET /products`, `GET /products/:slug`.
- [ ] Public: `POST /enquiries`, `POST /orders` (with validation + rate limiting).
- [ ] Admin: full products CRUD + status/inventory PATCH endpoints + image upload endpoints.
- [ ] Admin: categories CRUD.
- [ ] Admin: enquiries list/detail/status-update.
- [ ] Admin: orders list/detail/status+price-update.
- [ ] Admin: `GET /admin/stats`.
- [ ] Manually test every endpoint (Postman/Thunder Client/curl) before touching the frontend.

## Phase 4 — Frontend public site wiring (see `07-frontend-integration-map.md`)
- [ ] Add `.env` / `.env.example` with `VITE_API_BASE_URL`.
- [ ] Rewrite `src/services/api.ts` against the real backend.
- [ ] Update `Collection.tsx` (categories) — verify against real data.
- [ ] Update `BusinessWear.tsx` (product grid) — verify filtering by category still works, update
      product links to `/detail-page/:slug`.
- [ ] Update route in `App.tsx` for the product detail page to accept `:slug`.
- [ ] Rewrite `DetailPage.tsx` to fetch by slug and render all real fields (images, colors, sizes,
      sections, stock/out-of-stock state).
- [ ] Wire `BookAppointment.tsx` ("Enquire Now") submit handler to `POST /enquiries`.
- [ ] Wire `OrderOnline.tsx` ("Order Online") submit handler to `POST /orders`.

## Phase 5 — Dashboard wiring (see `06-dashboard-frontend-spec.md`)
- [ ] Real login: rewire `Login.tsx` to `POST /admin/login`, store token, add `<ProtectedRoute>`.
- [ ] Rewire `Dashboard.tsx` stats to `GET /admin/stats`.
- [ ] Rewire `Orders.tsx` to `GET /admin/orders` + status/price update.
- [ ] Rewire `Appointments.tsx` to `GET /admin/enquiries` + status update.
- [ ] Build new `Products.tsx` list page (`/dashboard/products`).
- [ ] Build new Add/Edit product form (`/dashboard/products/new`, `/dashboard/products/:id/edit`)
      covering every field, with the Active/Inactive toggle and the Unlimited-vs-Tracked-stock control.
- [ ] Add "Products" nav link in `DashboardLayout.tsx`.
- [ ] Add delete-with-confirmation and status/inventory quick-toggles on the list page.

## Phase 6 — Polish
- [ ] Loading states, empty states, and error states on every page that now fetches data.
- [ ] Confirm public product/category endpoints never leak `inactive` products.
- [ ] Confirm stock enforcement: tracked products with `stock_quantity = 0` show "Out of stock" and
      disable purchase actions on the public site; unlimited products never show that state.
- [ ] Basic responsive check on the dashboard product form (matches the responsiveness already present
      in `Orders.tsx`/`Appointments.tsx`).
- [ ] Remove `src/pages/dashboard/data/*.json` once both dashboard pages are fully backend-driven.
