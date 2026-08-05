# Database Schema — MySQL

- Engine: **MySQL** (local instance)
- Database name: **`grover`**
- Recommended: use an ORM (Prisma or Sequelize) to generate/migrate these tables rather than hand-written
  SQL, but the shape below is authoritative — the ORM schema/models must match it.
- All tables: `InnoDB`, `utf8mb4`, `created_at` / `updated_at` timestamps on every table.

## `admins`

Dashboard users (start with one seeded admin to replace the hardcoded `admin@grover.com` / `admin123`).

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| name | VARCHAR(120) | |
| email | VARCHAR(190) UNIQUE | |
| password_hash | VARCHAR(255) | bcrypt hash, never store plaintext |
| role | ENUM('admin','staff') DEFAULT 'admin' | for future role separation |
| created_at, updated_at | DATETIME | |

## `categories`

Supports nesting (parent/sub-category), matches existing `Category` shape.

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| parent_id | INT NULL, FK → categories.id | nullable, self-referencing |
| name | VARCHAR(150) | |
| slug | VARCHAR(160) UNIQUE | |
| image_url | VARCHAR(500) NULL | |
| gender | ENUM('male','female','unisex') | |
| created_at, updated_at | DATETIME | |

## `products`

Covers every field found on the single product page (`DetailPage.tsx`) plus the new
inventory/status requirements.

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| sku | VARCHAR(64) UNIQUE | |
| name | VARCHAR(200) | |
| slug | VARCHAR(220) UNIQUE | |
| gender | ENUM('male','female','unisex') | |
| category_id | INT NULL, FK → categories.id | primary category |
| price | DECIMAL(10,2) | |
| currency | VARCHAR(8) DEFAULT 'INR' | |
| description | TEXT NULL | maps to "Description" info section |
| materials | TEXT NULL | maps to "Materials" info section |
| details | TEXT NULL | maps to "Details" info section |
| packaging | TEXT NULL | maps to "Packaging" info section |
| status | ENUM('active','inactive') DEFAULT 'active' | inactive = hidden from public site |
| inventory_mode | ENUM('unlimited','tracked') DEFAULT 'unlimited' | per user's requirement |
| stock_quantity | INT NULL | only meaningful when inventory_mode = 'tracked'; NULL when unlimited |
| created_at, updated_at | DATETIME | |

### `product_sub_categories` (many-to-many)

A product can belong to multiple sub-categories (`product_sub_category_ids[]` in the old API shape).

| Column | Type |
|---|---|
| product_id | INT, FK → products.id |
| category_id | INT, FK → categories.id |

Composite PK (`product_id`, `category_id`).

### `product_images`

Gallery — multiple ordered images per product (front/back/full-length etc. today, but should support N).

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| product_id | INT, FK → products.id | |
| image_url | VARCHAR(500) | |
| sort_order | INT DEFAULT 0 | |

### `product_colors`

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| product_id | INT, FK → products.id | |
| name | VARCHAR(80) | e.g. "Grey" |
| code | VARCHAR(40) | e.g. "C7354" |
| image_url | VARCHAR(500) NULL | swatch/preview image |
| is_default | BOOLEAN DEFAULT FALSE | |

### `product_sizes`

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| product_id | INT, FK → products.id | |
| size_label | VARCHAR(20) | e.g. "48" |
| is_available | BOOLEAN DEFAULT TRUE | drives the "disabled" state on the size selector |

## `enquiries`

Maps to the **"Enquire Now"** page (`/enquire-now`, component `BookAppointment.tsx`), matching
`appointments.json` shape exactly.

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | expose as `APT-{id}` style reference if desired |
| name | VARCHAR(150) | |
| email | VARCHAR(190) | |
| contact_number | VARCHAR(40) | |
| budget | VARCHAR(80) | free text, e.g. "2 Lac" |
| appointment_mode | ENUM('walk-in','online') | |
| service | VARCHAR(120) | e.g. "Suits - Men" |
| preferred_date | DATE NULL | |
| preferred_time | VARCHAR(20) NULL | e.g. "02:00 PM" |
| message | TEXT | |
| accepted_terms | BOOLEAN DEFAULT FALSE | |
| status | ENUM('scheduled','completed','cancelled') DEFAULT 'scheduled' | dashboard-editable |
| created_at, updated_at | DATETIME | |

## `orders`

Maps to the **"Order Online"** page (`/order-online`, `OrderOnline.tsx`), matching `orders.json` shape.

| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | expose as `ORD-{id}` style reference if desired |
| first_name | VARCHAR(100) | |
| last_name | VARCHAR(100) | |
| email | VARCHAR(190) | |
| contact_number | VARCHAR(40) | |
| address | VARCHAR(500) | |
| tailoring_for | JSON | array, e.g. `["Men"]` — see note in 01-codebase-audit.md §3.4 |
| interested_in | JSON | array of strings |
| colors | JSON | array of strings |
| patterns | JSON | array of strings |
| message | TEXT | |
| status | ENUM('pending','in_progress','completed','cancelled') DEFAULT 'pending' | dashboard-editable |
| price | DECIMAL(10,2) NULL | admin assigns after quoting |
| created_at, updated_at | DATETIME | |

## Indexes

- `products`: index on `status`, `category_id`, `slug`
- `orders`, `enquiries`: index on `status`, `created_at`
- `categories`: index on `parent_id`, `gender`

## Seed data

Seed `admins` with one admin (email/password to be chosen by the developer at setup time — never commit
real credentials; use `.env` + a seed script). Optionally seed `categories`/`products` using the shapes
already visible in `src/pages/dashboard/data/orders.json` / `appointments.json` for the enquiries/orders
tables, and use the hardcoded values in `DetailPage.tsx` (colors, sizes, sections) as a reference product
seed.
