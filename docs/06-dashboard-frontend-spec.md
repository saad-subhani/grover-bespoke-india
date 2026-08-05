# Dashboard Frontend Spec

Build these against the endpoints in `04-backend-api-spec.md`, reusing the existing visual language
(`src/components/design-system.tsx`, `src/pages/dashboard/DashboardLayout.tsx`,
`src/pages/dashboard/Orders.tsx` and `Appointments.tsx` as the pattern reference for tables/lists).

## New routes to add in `src/App.tsx`

```
/dashboard/products              → product list
/dashboard/products/new          → add product form
/dashboard/products/:id/edit     → edit product form
```

Wrap these (and the existing `/dashboard`, `/dashboard/orders`, `/dashboard/appointments`) in the
`<ProtectedRoute>` guard described in `05-auth-and-security.md`.

Update `src/pages/dashboard/DashboardLayout.tsx`'s sidebar/nav to add a **Products** nav item alongside
the existing Orders/Appointments items.

## 1. Product List page (`/dashboard/products`)

Table or card-grid (match whichever pattern `Orders.tsx` uses) with columns/fields:

- Thumbnail image
- Name
- SKU
- Category
- Price
- **Status** — Active/Inactive badge, with a quick toggle switch (calls
  `PATCH /admin/products/:id/status`)
- **Inventory** — shows "Unlimited" or the numeric stock quantity; if tracked and stock is low
  (e.g. < 5, make the threshold configurable) show a visual warning
- Row actions: **Edit**, **Delete** (with confirmation dialog), and the status toggle above
- Toolbar: search box, category filter, status filter, "+ Add Product" button → `/dashboard/products/new`
- Pagination controls (uses `GET /admin/products` `page`/`limit`)

## 2. Add / Edit Product form (`/dashboard/products/new`, `/dashboard/products/:id/edit`)

One form, two modes (create vs edit — edit pre-fills from `GET /admin/products/:id`). Fields, grouped:

**Basics**
- Name (text, required)
- SKU (text, required, unique — show inline error on conflict)
- Slug (auto-generate from name, but allow manual override)
- Gender (select: Male / Female / Unisex)
- Category (select, populated from `GET /admin/categories`)
- Sub-categories (multi-select, populated from `GET /admin/categories`)
- Price + Currency

**Content**
- Description (textarea)
- Materials (textarea)
- Details (textarea)
- Packaging (textarea)

**Images**
- Multi-image upload with drag-to-reorder (sort_order), delete-per-image button. Show existing images
  in edit mode.

**Colors**
- Repeatable rows: name, code, swatch image upload, "default" radio

**Sizes**
- Repeatable rows or a checkbox grid of standard sizes (e.g. 44–60) with an "available" toggle per size,
  plus the ability to add a custom size label

**Status & Inventory** (the part the user specifically asked for)
- Status toggle: Active / Inactive
- Inventory mode: radio or switch — **"Track stock"** vs **"Unlimited"**
  - When "Track stock" is selected: show a numeric **Stock Quantity** input
  - When "Unlimited" is selected: hide the quantity input entirely (and the backend nulls it out)

Submit → `POST /admin/products` (create) or `PUT /admin/products/:id` (edit), then redirect to the
product list with a success toast.

## 3. Orders page (`/dashboard/orders`) — rewire, don't redesign

Replace the static `import orders from "./data/orders.json"` with a call to `GET /admin/orders`
(with loading/error states). Wire the existing status-change UI (if present) or add a status dropdown
per row that calls `PATCH /admin/orders/:id`. Add a price input if the UI doesn't already have one, since
`price` is admin-assigned per the data shape.

## 4. Appointments page (`/dashboard/appointments`) — rewire, don't redesign

Replace the static `import appointments from "./data/appointments.json"` with a call to
`GET /admin/enquiries`. Wire status updates to `PATCH /admin/enquiries/:id/status`.

## 5. Dashboard overview (`/dashboard`) — wire to stats endpoint

Replace any hardcoded numbers in `Dashboard.tsx` with data from `GET /admin/stats`.

## 6. Login page (`/dashboard/login`) — wire to real auth

Replace the hardcoded credential check with a call to `POST /admin/login`; keep the existing UI/markup,
just swap the `handleSubmit` logic and store the returned token per `05-auth-and-security.md`. Wire the
"Remember me" checkbox to control token persistence/expiry if feasible.
