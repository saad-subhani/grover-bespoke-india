# 11 — Remaining Implementation Checklist (Round 2)

Everything in the original `08-implementation-checklist.md` phases 0–5 is done. This is what's left.
Work in this order — each item is small and independently testable.

## A. Fix breaking bugs (do these first, before adding the new routing)

- [ ] `src/components/Categories.tsx` — replace `category.category_id` / `category.category_slug` /
      `category.category_image_url` / `category.category_name` with the real `Category` type's fields:
      `category.id`, `category.slug`, `category.image_url`, `category.name`. (See
      `09-current-status-audit.md` #1.)
- [ ] `src/components/RelatedProducts.tsx` — replace the hardcoded static `products` array with a real
      fetch (`fetchProducts` filtered by category, excluding the current product), fix the broken
      `<Link to="/detail-page">` calls to include `:slug`, and wire it to receive the current product's
      category/id as props from `DetailPage.tsx`. (See `09-current-status-audit.md` #5 and
      `10-dynamic-category-routing.md`, section "RelatedProducts.tsx — fully static".)
- [ ] `src/pages/BusinessWear.tsx` — stop fetching all products and filtering client-side; call
      `fetchProducts({ category_slug, gender })` (or `{ category_id, gender }`) directly, since the
      backend already filters correctly. (See `09-current-status-audit.md` #2.)

## B. Ship clean category routing (see `10-dynamic-category-routing.md` for full detail)

- [ ] Add `/category/:gender` and `/category/:gender/:categorySlug` routes in `src/App.tsx`.
- [ ] Remove the old `/collection` and `/business-wear` query-param routes once nothing links to them
      anymore.
- [ ] Update `Collection.tsx` (or whichever component now serves `/category/:gender`) to read `:gender`
      via `useParams`, not `useSearchParams`.
- [ ] Update `BusinessWear.tsx` (or whichever component now serves `/category/:gender/:categorySlug`)
      to read `:gender` and `:categorySlug` via `useParams`, resolve the category via
      `GET /categories/:slug` (already exists on the backend), and build a **dynamic** breadcrumb/title
      from the resolved category instead of the current hardcoded "Home / Men / Business Wear" text.
- [ ] Update `navbar.tsx` nav items to `/category/men` and `/category/women`.
- [ ] Update `Categories.tsx` category card links to `` `/category/${genderSlug}/${category.slug}` ``.
- [ ] (Optional, same area) Update `footer.tsx` category links to real category slugs where the
      category exists in the seeded data; otherwise leave them pointing at the gender-level
      `/category/men` or `/category/women`.

## C. Verify end-to-end after the above

- [ ] Start MySQL, run `npm run db:migrate` / confirm schema is current, run the seed script, start the
      backend (`npm run dev` in `/server`) and the frontend (`npm run dev` at the project root).
- [ ] Visit `/category/men` and `/category/women` — confirm category cards render real images/names and
      link correctly.
- [ ] Click into a category — confirm `/category/men/<real-slug>` shows only products in that category
      (not the whole catalog), with a correct breadcrumb/title.
- [ ] Open a product detail page, scroll to "You may also be interested in" — confirm it shows real
      products from the same category (not the 3 hardcoded suits) and that clicking one navigates
      correctly.
- [ ] Submit the Enquire Now and Order Online forms — confirm they appear in
      `/dashboard/appointments` and `/dashboard/orders` respectively.
- [ ] In `/dashboard/products`, add a product with `inventory_mode = tracked` and `stock_quantity = 0`
      — confirm it shows "Out of stock" and disables purchase actions on its public detail page; add
      another with `inventory_mode = unlimited` and confirm it never shows out-of-stock.
- [ ] Set a product to `inactive` in the dashboard — confirm it disappears from `/category/...` grids
      and its direct `/detail-page/:slug` URL returns a not-found state on the public site.

## Not required, but worth flagging to the user before building

- The `home.tsx` landing page still doesn't surface any real product/category data (per the original
  brief this was optional) — decide if featured products/categories should pull from the API now that
  it exists, or stay static content by design.
