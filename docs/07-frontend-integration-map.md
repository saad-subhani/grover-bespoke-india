# Public Site — Frontend Integration Map

Exact file-by-file changes needed on the public (non-dashboard) side once the backend exists.

## `src/services/api.ts`

Rewrite as the single API client for the new backend. Suggested shape:

```ts
const API_BASE = import.meta.env.VITE_API_BASE_URL // e.g. http://localhost:4000/api/v1

export interface Category { id, parent_id, name, slug, image_url, gender }
export interface ProductListItem { id, name, slug, image_url, gender, category_id, category_slug, price, currency }
export interface ProductDetail extends ProductListItem {
  sku, description, materials, details, packaging,
  images: { id, image_url, sort_order }[],
  colors: { id, name, code, image_url, is_default }[],
  sizes: { id, size_label, is_available }[],
  sub_category_ids: number[],
}

export async function fetchCategories(params?: { gender?: string; parent_id?: number }): Promise<Category[]>
export async function fetchProducts(params?: { category_id?: number; category_slug?: string; gender?: string }): Promise<ProductListItem[]>
export async function fetchProductBySlug(slug: string): Promise<ProductDetail>
export async function submitEnquiry(payload): Promise<{ id: number }>
export async function submitOrder(payload): Promise<{ id: number }>
```

Keep the same pagination-aggregation pattern the old functions used (loop pages until `total_pages` is
exhausted) if the new backend also paginates — or simplify if the new backend can return all rows in one
call for the (likely small) catalog size. Either is fine; document the choice in code comments.

## `src/pages/Collection.tsx`

No structural change needed — it already calls `fetchCategories()` and filters by `gender`. Only the
import path/types change (same names, new implementation).

## `src/pages/BusinessWear.tsx`

No structural change needed — already calls `fetchProducts()` and filters by `category_id`/`category_slug`.
Only the import path/types change. Note: the product grid links to a **static** route `/detail-page`
today (`<Link to="/detail-page">`) rather than a per-product URL — this should become
`/detail-page/:slug` (or `/product/:slug`) so each grid item links to its own product. Update:

- `src/App.tsx` — change the route from `/detail-page` to `/detail-page/:slug` (or rename to
  `/product/:slug`, your choice — keep it consistent).
- `src/pages/BusinessWear.tsx` — change `<Link to="/detail-page">` to `` <Link to={`/detail-page/${product.slug}`}> ``.
- `src/components/RelatedProducts.tsx` — same link update if it links to product pages.

## `src/pages/DetailPage.tsx`

Currently 100% hardcoded. Rewrite to:

1. Read `:slug` from the route (`useParams`).
2. Call `fetchProductBySlug(slug)` on mount, with loading/error/not-found states.
3. Replace every hardcoded value with the fetched data:
   - `colors` array → `product.colors`
   - `sizes` array → `product.sizes` (respect `is_available` for the disabled state)
   - the 3 hardcoded images → `product.images` (map over all, not just 3)
   - SKU text → `product.sku`
   - title → `product.name`
   - price → `product.price` formatted with `product.currency`
   - the 4 `infoSections` (`Description`/`Materials`/`Details`/`Packaging`) → pull from
     `product.description`, `product.materials`, `product.details`, `product.packaging` (only render a
     section if its content is non-empty)
   - breadcrumb → build from `product.category`/`product.gender`/`product.name` instead of the current
     hardcoded string
4. If the fetched product's `status` is `inactive`, treat as not-found (backend already excludes these
   from the public single-product endpoint per `04-backend-api-spec.md`, so a 404 response naturally
   handles this — just render a "product not found" state).
5. **Stock/inventory on the public page**: if `inventory_mode === 'tracked'` and `stock_quantity === 0`,
   disable "Buy It Now"/"Add To Cart" and show an "Out of stock" state. If `unlimited`, never disable
   for stock reasons.

## `src/pages/BookAppointment.tsx` (the "Enquire Now" page, route `/enquire-now`)

Add form state (`useState` per field, or a form library like `react-hook-form` — fine to introduce it,
it reduces boilerplate) and an `onSubmit` handler that calls `submitEnquiry(payload)` from
`services/api.ts`. On success, show a confirmation state (replace the form or show a toast/success
message); on error, show an inline error. Keep all existing fields/markup — only add state, validation,
and the submit call. Decide what to do with the fake "security code" widget per
`01-codebase-audit.md` §3.3 (replace with real anti-spam, or remove and rely on server-side rate
limiting — document the choice).

## `src/pages/OrderOnline.tsx` (the "Order Online" page, route `/order-online`)

Same pattern: wire the existing `useState<Set<string>>` selections (`tailoringFor`, `interestedIn`,
`colors`, `patterns`) plus the plain text inputs into a submit handler calling `submitOrder(payload)`
from `services/api.ts`. Add success/error UI. The "Submit" button currently has `type="button"` with no
`onClick` — wire it up.

## `src/components/Categories.tsx`

Only the `Category` type import path changes (from `services/api.ts`, new shape) — component logic
should be unaffected if the new type keeps the same field names documented above.

## Environment variables

Add `.env` (and `.env.example`) at the project root:

```
VITE_API_BASE_URL=http://localhost:4000/api/v1
```

Vite only exposes env vars prefixed `VITE_` to the client — use that convention.
