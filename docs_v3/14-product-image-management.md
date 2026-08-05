# 14 — Product Image Management (Featured Image + Gallery)

Backend for this already exists and is correct — this doc is almost entirely about the missing
**dashboard frontend UI**, plus one small public-site change to make "featured image" explicit.

## What already exists (confirmed, don't rebuild)

- `product_images` table (`ProductImage` model): `id`, `product_id`, `image_url`, `sort_order`.
- `POST /admin/products/:id/images` — multipart upload (multer, up to 10 files per call), saves files to
  `server/uploads/`, creates a `ProductImage` row per file with incrementing `sort_order`.
- `DELETE /admin/products/:id/images/:imageId` — deletes the DB row and the file on disk.
- `GET /admin/products/:id` already returns `images: [{ id, image_url, sort_order }]`.
- `GET /products/:slug` (public) already returns the full `images[]` array, ordered by `sort_order`.
- `express.static` already serves `/uploads` — uploaded files are immediately reachable at
  `http://localhost:4000/uploads/<filename>`.

## "Featured image" convention

No new column needed. **Featured image = the image with the lowest `sort_order`** (i.e. `images[0]`
after the existing `orderBy: sortOrder asc`). This is already how `GET /products` (the list endpoint)
picks a thumbnail today — confirmed in `server/src/routes/admin.js` / `public.js`, list queries already
do `images: { orderBy: { sortOrder: "asc" }, take: 1 }` to get one representative image per product for
grid views. Keep this convention; just make it visible and controllable in the dashboard (see below).

## Dashboard UI to build (`src/pages/dashboard/ProductForm.tsx`)

Add an **Images** section to the form (new product: enabled after the product is first saved, since
image upload needs a `product_id` to attach to — see flow note below; edit product: available
immediately).

1. **Upload control** — drag-and-drop area or a plain file input accepting multiple images
   (`accept="image/*" multiple`), calling `POST /admin/products/:id/images` with the selected files as
   `FormData`. Show upload progress/a loading state per batch.
2. **Gallery grid** — thumbnail grid of all `images[]` for this product, each showing:
   - the image
   - a "Set as featured" action if it isn't already first in order (moves it to `sort_order = 0`,
     shifting others down — either a dedicated small backend endpoint
     `PATCH /admin/products/:id/images/reorder` accepting the new ordered id list, or, if kept simpler,
     drag-to-reorder that recomputes and PATCHes all `sort_order` values at once)
   - a delete button, calling `DELETE /admin/products/:id/images/:imageId`, with confirmation
   - a visual badge on whichever image is currently first (e.g. "Featured")
3. **Reordering** — drag-to-reorder the grid (a lightweight library like `@dnd-kit/sortable` is fine to
   add — this is exactly the kind of interaction not worth hand-rolling). On drop, persist the new order.
   If a reorder endpoint doesn't exist yet on the backend, add one:
   ```
   PATCH /admin/products/:id/images/reorder
   body: { image_ids: [id_in_new_order, ...] }
   ```
   which updates each image's `sort_order` to its index in the array. Add this alongside the existing
   image routes in `server/src/routes/admin.js`.

## New-product flow (image upload needs a product_id first)

Since images attach to an existing product row, handle the "Add Product" case one of two ways — pick
one and be consistent:

- **Recommended:** Save the product first (via the existing `POST /admin/products` with all non-image
  fields), then immediately show the Images section (product now has an id), same as the edit flow.
  This means "Add Product" becomes a two-step save (create basic record → then attach images) rather
  than one big multipart submission — simpler to reason about and matches how the delete/reorder
  endpoints already expect an existing product id.
- Alternative (more work, not recommended unless specifically wanted): stage image files in local
  component state before the product exists, and upload them right after creation succeeds, inside the
  same submit handler. Only do this if the one-step "everything in one form submit" UX is a hard
  requirement — it adds meaningful complexity (need to hold File objects in memory, handle partial
  failure between product creation succeeding and image upload failing, etc.) for a marginal UX gain.

## Products list page (`src/pages/dashboard/Products.tsx`) — small addition

The list/table already shows a thumbnail per row (per the original dashboard spec) — confirm it's using
`images[0]`/the featured image from the list endpoint (it should be, since the backend already returns
one image per product for list views); if the thumbnail column is currently blank/placeholder because no
products have images yet (likely, since there was no way to add them until now), no code change is
needed there — it will start working as soon as products actually have images attached.

## Public site — no change needed beyond what Round 2/rich-text already covers

`DetailPage.tsx` already renders `product.images[]` as a full gallery (confirmed in earlier rounds) and
`BusinessWear.tsx`/`RelatedProducts.tsx` already use `product.image_url` (the list endpoint's single
representative image) for grid thumbnails. Once real images exist (because the dashboard can finally
upload them), these all work with no further frontend change — this section exists only to confirm that
and prevent redundant "fix the gallery" work when the actual gap was purely upload capability.
