# Backend REST API Spec

Recommended stack: **Node.js + Express** (or Fastify) + **MySQL** via **Prisma** or **Sequelize** ORM +
**JWT** for admin auth + **bcrypt** for password hashing + **zod** or **express-validator** for request
validation + **multer** (or direct-to-disk/S3-style) for product image uploads. Use these libraries to
keep hand-written code minimal — this is explicitly fine per the brief ("you can use libraries and
frameworks if they help code less").

Base URL suggestion: `http://localhost:<port>/api/v1` (mirrors the old API's `/api/v1` convention so the
frontend URL-building patterns don't need to change shape, only the base).

All list endpoints should support pagination (`page`, `limit`) the same way the old API did, since the
frontend pagination-aggregation logic in `Collection.tsx`/`BusinessWear.tsx` will be rewritten to call
these.

## Public endpoints (no auth)

### Categories
- `GET /categories` — query params: `gender` (male/female/unisex), `parent_id`, `page`, `limit`
  → list of categories (see schema in `03-database-schema.md`)
- `GET /categories/:slug` — single category

### Products
- `GET /products` — query params: `category_id`, `category_slug`, `gender`, `page`, `limit`,
  `status=active` (public endpoint should **only ever return `status = active` products**, regardless
  of query params — inactive products must never be exposed publicly)
  → list of products with primary image, price, name, slug (grid-friendly shape)
- `GET /products/:slug` — **single product**, full detail: all fields from `03-database-schema.md`
  `products` table + `images[]`, `colors[]`, `sizes[]`, `sub_category_ids[]`. This powers
  `DetailPage.tsx`. Must 404 if the product is `inactive` (or return it only when requested via the
  authenticated dashboard endpoint below).

### Enquiries ("Enquire Now" form)
- `POST /enquiries` — body = all fields from `01-codebase-audit.md` §3.3. Validate required fields
  server-side (name, email, contact_number, budget, appointment_mode, service, message,
  accepted_terms must be `true`). Return `201` with the created record's id/reference.

### Orders ("Order Online" form)
- `POST /orders` — body = all fields from `01-codebase-audit.md` §3.4. Validate required fields
  server-side. Return `201` with the created record's id/reference.

## Admin endpoints (JWT auth required — see `05-auth-and-security.md`)

### Auth
- `POST /admin/login` — body `{ email, password }` → `{ token, admin: { id, name, email, role } }`
- `POST /admin/logout` — optional, if using refresh tokens / server-side session invalidation
- `GET /admin/me` — returns current admin from token, for session restore on dashboard load

### Products (full CRUD — powers the new `/dashboard/products` pages)
- `GET /admin/products` — list **all** products regardless of status, with `status`, `inventory_mode`,
  `stock_quantity` included; supports `page`, `limit`, `search`, `status`, `category_id` filters
- `POST /admin/products` — create; body includes all fields in `03-database-schema.md` `products` table
  plus arrays for `images`, `colors`, `sizes`, `sub_category_ids`
- `GET /admin/products/:id` — single product, full detail, for the edit form
- `PUT /admin/products/:id` — update any/all fields
- `PATCH /admin/products/:id/status` — quick toggle, body `{ status: 'active' | 'inactive' }`
- `PATCH /admin/products/:id/inventory` — body `{ inventory_mode: 'unlimited' | 'tracked', stock_quantity?: number }`
  — when `inventory_mode` is set to `unlimited`, server should null out `stock_quantity`
- `DELETE /admin/products/:id` — delete (consider soft-delete via a `deleted_at` column if the dashboard
  should keep order history referencing products that were later removed — optional enhancement, not
  required for v1)
- `POST /admin/products/:id/images` — upload/attach image(s) (multipart form-data)
- `DELETE /admin/products/:id/images/:imageId` — remove an image

### Categories (admin CRUD, needed to populate the product form's category dropdown and manage taxonomy)
- `GET /admin/categories`, `POST /admin/categories`, `PUT /admin/categories/:id`,
  `DELETE /admin/categories/:id`

### Enquiries (powers `/dashboard/appointments`, replacing the static `appointments.json` import)
- `GET /admin/enquiries` — list, filters: `status`, `date_from`, `date_to`, `search`
- `GET /admin/enquiries/:id`
- `PATCH /admin/enquiries/:id/status` — body `{ status }`
- `DELETE /admin/enquiries/:id` — optional

### Orders (powers `/dashboard/orders`, replacing the static `orders.json` import)
- `GET /admin/orders` — list, filters: `status`, `date_from`, `date_to`, `search`
- `GET /admin/orders/:id`
- `PATCH /admin/orders/:id` — update `status` and/or `price`
- `DELETE /admin/orders/:id` — optional

### Dashboard stats (powers `Dashboard.tsx` overview)
- `GET /admin/stats` — suggested shape: `{ total_products, active_products, inactive_products,
  low_stock_products, total_enquiries, pending_enquiries, total_orders, pending_orders,
  recent_orders[], recent_enquiries[] }`

## Response conventions

- Success: `{ success: true, data: ... , meta?: { page, limit, total, total_pages } }`
- Error: `{ success: false, error: { message, code? } }` with correct HTTP status codes (400 validation,
  401 unauthenticated, 403 forbidden, 404 not found, 409 conflict e.g. duplicate SKU/slug, 500 server)
- CORS: enable for the frontend's dev (`http://localhost:5173` Vite default) and production origins.
