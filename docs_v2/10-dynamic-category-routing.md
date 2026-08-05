# 10 — Dynamic Category Routing Spec

Goal: replace query-string category browsing (`/collection?gender=male`,
`/business-wear?category_id=1&category_slug=suits`) with clean, dynamic slug routes, e.g.
`/category/women` and `/category/women/suits` — matching how the product page already works
(`/detail-page/:slug`).

## New routes (replace, don't add alongside)

In `src/App.tsx`:

```
/category/:gender                → gender landing page (was /collection?gender=)
/category/:gender/:categorySlug  → product grid for one category (was /business-wear?category_id&category_slug)
```

- `:gender` is `men` or `women` in the URL (map to the DB's `male`/`female` internally — keep the URL
  human-friendly; a small `genderSlugToDb` / `genderDbToSlug` helper pair is enough, no schema change
  needed).
- `:categorySlug` is the category's real `slug` column value — already exists in the DB/API, nothing
  new to add there.
- Remove the old `/collection` and `/business-wear` routes entirely once every internal link has been
  updated (don't leave both old and new routes live — that just creates two ways to reach the same
  page and doubles the maintenance surface).
- If you'd rather keep the existing page **component** filenames (`Collection.tsx`, `BusinessWear.tsx`)
  to minimize diff noise, that's fine — only the **route paths** and the **params they read** need to
  change, not necessarily the file names. Your call, just keep it consistent.

## `Collection.tsx` (gender landing page) changes

- Replace `useSearchParams()` / `searchParams.get('gender')` with `useParams<{ gender: string }>()`.
- Map the URL's `men`/`women` to the API's `male`/`female` before calling `fetchCategories({ gender })`.
- If `:gender` isn't `men` or `women`, show a not-found state (don't silently default to `male` like
  today's `|| 'male'` fallback does — that fallback is exactly the kind of thing that hides a bad link
  instead of surfacing it).

## `BusinessWear.tsx` (product grid) changes

- Replace `useSearchParams()` with `useParams<{ gender: string; categorySlug: string }>()`.
- Call `fetchCategories()` (or a new `fetchCategoryBySlug(slug)` — see API addition below) to resolve
  the category's `id`/`name` from `categorySlug`, then call
  `fetchProducts({ category_slug: categorySlug, gender })` — **passing the params to the API this
  time**, not fetching everything and filtering client-side (fixes bug #2 in
  `09-current-status-audit.md`).
- Build the `PageHeader` breadcrumb and title dynamically from the resolved category, e.g.
  `Home / {Men|Women} / {Category Name}` and `{Category Name}` as the heading — replacing the hardcoded
  `"Home / Men / Business Wear"` / `"Men's Business Wear"` text.

## Backend — already correct, no change needed

Confirmed in `server/src/routes/public.js`:

- `GET /categories/:slug` already exists and correctly resolves a category by its `slug`.
- `GET /products` already filters correctly on `category_slug` via a proper relational match
  (`where.category = { slug: category_slug }`), **not** a substring match. The bug described in
  `09-current-status-audit.md` #2 is entirely on the frontend (`BusinessWear.tsx` not passing the
  params through, and doing its own incorrect client-side substring filter instead of trusting the
  backend). Fixing `BusinessWear.tsx` to actually call `fetchProducts({ category_slug, gender })`
  is sufficient — no backend work required for this part.

## `Categories.tsx` component fix (required regardless of routing change)

Fix the field-name mismatch first (bug #1 in `09-current-status-audit.md`) — update to the current
`Category` type's real fields (`id`, `slug`, `name`, `image_url`), and point the link at the new route:

```tsx
key={category.id}
to={`/category/${genderDbToSlug(category.gender)}/${category.slug}`}
src={category.image_url ?? undefined}
{category.name}
```

## `navbar.tsx` changes

```tsx
{ label: "Mens", to: "/category/men" },
{ label: "Women's", to: "/category/women" },
```

## `footer.tsx` changes (optional but recommended while touching this area)

Point each category label at its real category slug instead of the generic `/business-wear` for all of
them — requires knowing/seeding the actual category slugs that exist for "Suits", "Overcoats",
"Blazers", etc. If those categories don't exist yet in the seeded data, either seed them or leave the
footer links generic (linking to `/category/men` / `/category/women` instead of a specific sub-category)
until the catalog is populated — don't hardcode a `categorySlug` that doesn't exist in the DB.

## `RelatedProducts.tsx` — fully static, needs real wiring (not just a link fix)

This component was never touched during backend integration. It currently defines a **hardcoded local
array** of 3 fake products (`{ name, price, image }`, using bundled placeholder images), completely
independent of the API, database, or which product page it's rendered on:

```tsx
const products = [
  { name: "Slim fit formal two piece suit", price: "₹11,588", image: suitOne },
  { name: "Slim fit formal two piece suit", price: "₹11,588", image: suitTwo },
  { name: "Slim fit formal two piece suit", price: "₹11,588", image: suitThree },
];
```

And its two `<Link to="/detail-page">` calls have no `:slug` (dead links against the current route).

Fix properly, not just cosmetically:

1. Accept props from the parent (`DetailPage.tsx`) — at minimum the current product's `category_id` (or
   `category_slug`) and its own `id`/`slug` so it can exclude itself from the results.
2. Fetch real related products via `fetchProducts({ category_id, gender })` (already supports this),
   client-side filter out the current product by id, and cap to ~3–4 results.
3. Render each with real `product.image_url`, `product.name`, `product.price`, and link to
   `` `/detail-page/${product.slug}` ``.
4. Update `DetailPage.tsx` to pass the needed props: `<RelatedProducts categoryId={product.category_id} gender={product.gender} excludeId={product.id} />`.
5. Handle the empty-state (no related products found) gracefully — hide the section rather than
   showing an empty grid.
