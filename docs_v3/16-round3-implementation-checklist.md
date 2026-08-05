# 16 — Round 3 Implementation Checklist

Work in this order — later items depend on earlier ones being in place.

## A. Rich text content fields (`13-rich-text-content-fields.md`)
- [ ] Add Tiptap (or React Quill) to the frontend.
- [ ] Add `sanitize-html` to the backend.
- [ ] Build a shared `RichTextEditor` component; replace the 4 textareas in `ProductForm.tsx`.
- [ ] Sanitize `description`/`materials`/`details`/`packaging` server-side on create + update in
      `server/src/routes/admin.js` before saving.
- [ ] Update `DetailPage.tsx` to render these 4 fields with `dangerouslySetInnerHTML` instead of plain
      text.
- [ ] Verify: create/edit a product with bold text and a bullet list in Description, confirm it
      renders formatted (not literal HTML tags, not plain unformatted text) on the public product page.

## B. Product image management (`14-product-image-management.md`)
- [ ] Decide and implement the new-product image flow (recommended: save product first, then show
      Images section — see doc for the tradeoff if choosing the alternative).
- [ ] Build the Images section in `ProductForm.tsx`: multi-upload, gallery grid, delete, "set as
      featured" / drag-to-reorder.
- [ ] If drag-to-reorder is built, add the `PATCH /admin/products/:id/images/reorder` endpoint on the
      backend.
- [ ] Verify: add a product, upload 3+ images, reorder so a different image is first, confirm that
      image now shows as the thumbnail on `/dashboard/products`, `/category/:gender/:categorySlug`
      grids, and as the primary image on `/detail-page/:slug`.

## C. Cart + Checkout (`15-cart-and-checkout.md`)
- [ ] Build `CartContext` (state, localStorage persistence, quantity capping for tracked-inventory
      items).
- [ ] Wire `Add To Cart` / `Buy It Now` on `DetailPage.tsx` to the cart context.
- [ ] Add cart icon + item-count badge to `navbar.tsx` (desktop + mobile).
- [ ] Build `SideCart.tsx` slide-out drawer.
- [ ] Build `/cart` page.
- [ ] Build `/checkout` page — hero section matching `/enquire-now`/`/order-online`, form matching the
      same field/input styling, order summary panel, empty-cart redirect guard.
- [ ] Backend: add `source` column to `orders`, add `order_items` table/model, add
      `POST /orders/checkout` with server-side price/stock validation, extend
      `GET /admin/orders/:id` to include items.
- [ ] Update `Orders.tsx` (dashboard) to distinguish and correctly display `custom_form` vs
      `cart_checkout` orders, including line items for the latter.
- [ ] Add `submitCheckout` to `src/services/api.ts`.
- [ ] Verify end-to-end: add 2 different products (one tracked-stock, one unlimited) to cart from their
      product pages, adjust quantity in the sidecart, remove one item from the full `/cart` page,
      proceed to `/checkout`, submit, confirm the order (with correct line items, correct server-priced
      total, and correct `source = cart_checkout`) appears in `/dashboard/orders`, and confirm the
      tracked product's `stock_quantity` decremented correctly if stock-decrement was implemented.
- [ ] Verify stock enforcement: try to order more of a tracked product than is in stock — confirm the
      checkout is rejected with a clear message rather than silently succeeding or clamping.

## Cross-cutting check

- [ ] Confirm the "Buy It Now" express path (product page → straight to `/checkout` with just that one
      item) still works correctly alongside a cart that may already contain other items — decide and
      document whether "Buy It Now" adds to the existing cart or checks out only that single item
      in isolation (recommended: adds to cart same as Add To Cart, then navigates to checkout, so the
      cart stays the single source of truth and nothing is checked out "outside" the cart state).
