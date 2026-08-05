# Codebase Audit

Stack found: **React 19 + TypeScript + Vite 8 + React Router 7 + Tailwind CSS 4 + Framer Motion**.
No backend exists today. No `.env`, no server folder. The only "backend" is a third-party API consumed
directly from the browser in `src/services/api.ts`.

## 1. The current (unwanted) API integration

File: `src/services/api.ts`

- Base URL: `https://core.stitchd.co/api/v1`
- `fetchCategories()` → `GET /category` (paginated, 100/page) → used in `src/pages/Collection.tsx`
  and typed via `src/components/Categories.tsx`.
- `fetchProducts()` → `GET /product` (paginated, 100/page) → used in `src/pages/BusinessWear.tsx`.
- Returned types currently defined in this same file: `Category`, `Product` (fields listed in
  section 3 below).

This is a **read-only, third-party SaaS product catalog API** with no auth, no write endpoints, and no
connection to enquiries/orders/dashboard at all. It must be fully removed (see `02-remove-old-api.md`)
and replaced by our own backend + MySQL database.

## 2. Pages and what they need

| Route | File | Purpose | Backend need |
|---|---|---|---|
| `/` | `src/pages/home.tsx` | Landing page | Mostly static; may show featured products later (optional) |
| `/collection` | `src/pages/Collection.tsx` | Category grid by gender (`?gender=male\|female`) | Categories API |
| `/business-wear` | `src/pages/BusinessWear.tsx` | Product grid, filterable by `category_id`/`category_slug` query params | Products API (list + filter) |
| `/detail-page` | `src/pages/DetailPage.tsx` | **Single product page** — currently 100% hardcoded/static | Single product API (see field list below) |
| `/enquire-now` | `src/pages/BookAppointment.tsx` (component name is misleading — this is the "Enquire Now" page) | Store-visit enquiry form | Enquiries API (create) |
| `/order-online` | `src/pages/OrderOnline.tsx` (page title reads "Order Online") | Bespoke order / appointment request form | Orders API (create) |
| `/dashboard/login` | `src/pages/dashboard/Login.tsx` | Admin login — **currently hardcoded** `admin@grover.com` / `admin123` stored in `localStorage` | Real auth API |
| `/dashboard` | `src/pages/dashboard/Dashboard.tsx` | Admin overview/stats | Stats API (counts, recent activity) |
| `/dashboard/orders` | `src/pages/dashboard/Orders.tsx` | Lists orders — **currently reads static** `data/orders.json` | Orders API (list, update status) |
| `/dashboard/appointments` | `src/pages/dashboard/Appointments.tsx` | Lists enquiries — **currently reads static** `data/appointments.json` | Enquiries API (list, update status) |
| *(missing — must be built)* `/dashboard/products` | new | Product list + add/edit/delete/active-toggle/stock | Products API (full CRUD) |

## 3. Field inventory (exact, taken from the existing code — the backend/DB must support all of these)

### 3.1 Single Product Page (`src/pages/DetailPage.tsx`)

Currently hardcoded. Fields present on the page today:

- `sku` (text) — e.g. `SKU: 26IMZ4068PFCK`
- `title` / product name (text) — e.g. "Grey solid slim fit formal two piece suit."
- `price` (number, currency ₹ / INR)
- `breadcrumb` — derived from category hierarchy (Home / Gender / Category / Product name)
- `images` — a **gallery** of multiple images (front / back / full-length shown today); needs to
  support N images per product, ordered
- `colors` — array of `{ name, code (SKU-like color code), image }`; one is selected/active by default
- `sizes` — array of size labels (e.g. `44..60`); each size can be **disabled** (out of stock) or
  enabled; one is active/default
- `infoSections` — repeatable **content blocks**, each `{ title, content }`. Today: `Description`,
  `Materials`, `Details`, `Packaging`. These should be structured so the dashboard can add/edit/remove
  them per product (or keep the same 4 fixed sections — recommend keeping fixed field names:
  `description`, `materials`, `details`, `packaging`, all optional long text).
- Implied elsewhere (from `src/services/api.ts` `Product` type used on grid pages): `product_slug`,
  `product_gender` (`male`/`female`/`unisex`), `product_category_id`, `product_category_slug`,
  `product_sub_category_id`, `product_sub_category_slug`, `product_sub_category_ids[]` (a product can
  belong to multiple sub-categories), `starting_price`, `price_currency`.
- **Not present today, must be added per user's requirements**: `status` (`active`/`inactive`),
  `inventory_mode` (`unlimited`/`tracked`), `stock_quantity` (nullable int, only used when tracked).

### 3.2 Categories (from `src/services/api.ts` `Category` type, used in `Collection.tsx` / `Categories.tsx`)

- `category_id`, `category_parent_id` (nullable — categories can be nested, parent/child),
  `category_name`, `category_slug`, `category_image_url`, `category_gender` (`male`/`female`/`unisex`)

### 3.3 "Enquire Now" page (`src/pages/BookAppointment.tsx`, route `/enquire-now`)

Form fields on the page today:

- `name` (text, required)
- `email` (email, required)
- `contactNumber` (text, required)
- `budget` (free text, e.g. "1 Lac" — required)
- `appointmentMode` — radio: `Walk-in` | `Online` (required)
- `service` — select: `Suits - Men` | `Suits - Women` | `Wedding Wear` | `Alterations` (required)
- `preferredDate` (from the calendar widget)
- `preferredTime` (from the time-slot list)
- `message` (textarea, required)
- `acceptedTerms` (checkbox, required)
- A client-side "security code" (fake captcha) — replace with a real mechanism (e.g. hCaptcha/reCAPTCHA
  or a simple honeypot + rate limiting) or drop it; note this in your build, don't silently keep a fake
  captcha.

This matches exactly the shape already mocked in `src/pages/dashboard/data/appointments.json`, which
also shows the dashboard-managed field: `status` (`Scheduled` | `Completed` | others as needed).

### 3.4 "Order Online" page (`src/pages/OrderOnline.tsx`, route `/order-online`)

Form fields on the page today:

- `firstName`, `lastName` (text, required)
- `email` (email, required)
- `contactNumber` (text, required)
- `address` (text, required)
- `tailoringFor` — multi-select chips: `Men` | `Women` (UI allows multiple selection via a `Set`, but
  the mocked data `orders.json` stores a single string — **decide and document**: recommend storing as
  a JSON array in DB to match the UI's actual multi-select behavior, even though today's mock data only
  shows one value)
- `interestedIn` — multi-select chips: `Suits`, `Tuxedos`, `Blazers`, `Shirts`, `Ethnic Wear`,
  `Trousers`, `Men's Overcoats`, `Women's Overcoats`, `Women's Formals` (array)
- `colors` — multi-select chips: `Black`, `Blue`, `Grey`, `Others` (array)
- `patterns` — multi-select chips: `Solids (No Pattern)`, `Pinstrips`, `Checks`, `Bird's Eye`,
  `Nailhead`, `Self Striped`, `Sharkskin`, `Hopsack`, `Hound's Tooth`, `Chalk Strips` (array)
- `message` (textarea, required)

Dashboard-managed fields already mocked in `src/pages/dashboard/data/orders.json`: `status` (e.g.
`Completed`, `In Progress`), `date`, `price` (admin assigns a price once the order is quoted).

### 3.5 Dashboard — Orders & Appointments list pages

`src/pages/dashboard/Orders.tsx` and `src/pages/dashboard/Appointments.tsx` already exist with table/list
UI, but read from static JSON files (`src/pages/dashboard/data/*.json`). These need to be rewired to
call the real backend list + status-update endpoints instead of importing the JSON files.

### 3.6 Dashboard — Products (does not exist yet, must be built)

No product management UI exists anywhere in the codebase today. Per requirements, build:

- **Product list** page — table/grid of all products with: image, name, SKU, category, price, status
  (active/inactive), inventory mode, stock qty (or "Unlimited"), and row actions (edit, delete, toggle
  active/inactive).
- **Add product** page/modal — form covering every field in section 3.1.
- **Edit product** page/modal — same form, pre-filled.
- **Delete** — with confirmation.
- **Inactive/Available toggle** — quick switch on the list without opening the full edit form.
- **Stock quantity** — editable inline or via edit form; only relevant when `inventory_mode = tracked`.
  When `inventory_mode = unlimited`, hide/disable the stock quantity input.

## 4. Design system / reusable UI already available

`src/components/design-system.tsx` exports shared building blocks (`Card`, `PageHeader`, `PageShell`,
`Section`, `Button`, `Breadcrumb`, `Stagger`, `motionVariants`, `motionViewport`, `PageTransition`) —
reuse these for the new dashboard product pages instead of inventing new styling patterns, to stay
visually consistent with `Orders.tsx` / `Appointments.tsx` / `DashboardLayout.tsx`.

## 5. Environment / config notes

- No `.env` file exists yet — one must be created for backend DB credentials and API base URL.
- No API base URL env var currently exists on the frontend; `API_BASE` is hardcoded in
  `src/services/api.ts`. Replace with `import.meta.env.VITE_API_BASE_URL` (Vite env convention).
- `package.json` has no backend dependencies (no express, mysql2, prisma, sequelize, jsonwebtoken,
  bcrypt, etc.) — these must be added to a new backend project (see `08-implementation-checklist.md`
  for recommended project layout: separate `/server` folder vs. separate repo).
