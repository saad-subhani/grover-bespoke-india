# 09 — Current Status Audit (Round 2)

This audit is based on the actual delivered codebase (`grover__2_.zip`), not assumptions. Read this
before touching anything so no working code gets redone.

## What is fully built and working

- **Backend** (`/server`): Express + Prisma + MySQL, matches the originally specified schema and API
  spec almost exactly. `Admin`, `Category`, `Product` (+ sub-categories, images, colors, sizes),
  `Enquiry`, `Order` models all present in `prisma/schema.prisma`. Routes split cleanly into
  `routes/public.js`, `routes/admin.js`, `routes/auth.js`, with `middleware/auth.js` guarding
  `/admin/*`. JWT auth with bcrypt password hashing is implemented correctly in `routes/auth.js`.
- **`src/services/api.ts`**: fully rewritten, no trace of the old Stitchd integration. Exposes typed
  public functions (`fetchCategories`, `fetchProducts`, `fetchProductBySlug`, `submitEnquiry`,
  `submitOrder`) and a full set of `admin*` functions for the dashboard, using a bearer token from
  `localStorage.getItem("dashboard_token")`.
- **`DetailPage.tsx`**: fully dynamic — reads `:slug` from the route, calls `fetchProductBySlug`,
  handles loading/error/not-found, computes `isOutOfStock` from `inventory_mode`/`stock_quantity`.
  This part of the brief is done correctly.
- **`BookAppointment.tsx`** ("Enquire Now") and **`OrderOnline.tsx`** ("Order Online"): both call
  `submitEnquiry`/`submitOrder` on real form submit handlers.
- **Dashboard**: `Login.tsx` calls real `POST /admin/login`; `ProtectedRoute` component guards
  dashboard routes; `Products.tsx` + `ProductForm.tsx` exist (new, as required) alongside the rewired
  `Orders.tsx` and `Appointments.tsx`.

## What is broken or incomplete

### 1. `src/components/Categories.tsx` — field-name mismatch bug (breaking)

This component was **not updated** when `services/api.ts` was rewritten. It still reads the old
Stitchd-shaped fields:

```tsx
key={category.category_id}
to={`/business-wear?category_id=${category.category_id}&category_slug=${category.category_slug}`}
src={category.category_image_url}
{category.category_name}
```

But the new `Category` type (`src/services/api.ts`) is:

```ts
export interface Category {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  image_url: string | null;
  gender: "male" | "female" | "unisex";
}
```

Every one of those four reads is `undefined` today. Result: broken `<img>` tags, a broken link
(`category_id=undefined&category_slug=undefined`), a missing/blank title, and a React `key` warning.
This is why "is the backend attached" feels unresolved on the category grid — the *data* is attached
and loading correctly (confirmed in `Collection.tsx`), but the *component consuming it* wasn't updated
to match.

### 2. `src/pages/BusinessWear.tsx` — not using server-side filtering

`fetchProducts()` already accepts `{ category_id, category_slug, gender }` and the backend
(`GET /products`) already supports those query params (per `04-backend-api-spec.md`). But
`BusinessWear.tsx` currently calls `fetchProducts()` with **no arguments**, fetches the entire product
catalog every time, and filters client-side:

```tsx
fetchProducts() // no params passed
  .then((all) => {
    if (categoryId || categorySlug) {
      const filtered = all.filter((p) => {
        if (id !== null) { if (p.category_id === id) return true }
        if (categorySlug) { if (p.slug?.includes(categorySlug)) return true }
        return false
      })
      ...
```

Two problems: (a) it doesn't scale — as the catalog grows this fetches everything on every page view;
(b) `p.slug?.includes(categorySlug)` matches on the **product's own slug string**, not its category,
so it will produce false positives/negatives (e.g. a product slug that happens to contain the category
slug as a substring gets wrongly included; a product correctly in that category but with an unrelated
slug gets wrongly excluded).

### 3. No clean slug-based category routes — still query-string based

Product pages are slug-based (`/detail-page/:slug`) — good. But category browsing is not:

- Navbar links to `/collection?gender=male` and `/collection?gender=female`
  (`src/components/navbar.tsx`)
- Category cards link to `/business-wear?category_id=1&category_slug=suits` (once fixed per bug #1)

This is what you're asking about: you want `/category/women` style URLs instead. See
`10-dynamic-category-routing.md` for the exact route plan to replace these with clean, bookmarkable,
SEO-friendly slug routes — e.g. `/category/women` and `/category/women/suits`.

### 4. Hardcoded breadcrumb on `BusinessWear.tsx`

```tsx
<PageHeader eyebrow="Home / Men / Business Wear" title={<>Men&apos;s <span className="italic">Business Wear</span></>} ... />
```

This is static text regardless of which category is actually being viewed. Once category routing is
dynamic (item #3), this breadcrumb and heading must be built from the real category name/gender being
viewed, not hardcoded "Men / Business Wear" every time.

### 5. `src/components/RelatedProducts.tsx` — stale static link (breaking)

Same class of bug as `Categories.tsx`: it links to a static `/detail-page` with no slug —

```tsx
<Link to="/detail-page" className="block">
...
<Link to="/detail-page">
```

— instead of `` `/detail-page/${product.slug}` `` like `BusinessWear.tsx` correctly does. Every
"related product" click currently goes to `/detail-page` with no `:slug` param, which the route
(`/detail-page/:slug`) won't match, so this is a dead/broken link today.

### 6. Footer category links are generic (minor, optional)

`src/components/footer.tsx` links every category label ("Suits", "Overcoats", "Blazers", "Shirts &
Trousers", "Tuxedos", "Ethnic Wear", "Ladies Overcoats", "Ladies Formal Dresses") all to the same
`/business-wear` with no category filter at all. Not a bug introduced by the backend work, but worth
fixing at the same time since it's the same category-routing work — see `10-dynamic-category-routing.md`.
