# 12 — Round 2 Verification + Round 3 Scope

## Round 2 fixes — verified in the latest upload, all confirmed done

Checked directly against the code, not assumed:

- `src/components/Categories.tsx` — now correctly uses `category.id`, `category.slug`,
  `category.image_url`, `category.name`, and links to
  `` `/category/${genderDbToSlug(category.gender)}/${category.slug}` ``. Fixed.
- `src/pages/BusinessWear.tsx` — now reads `:gender`/`:categorySlug` via `useParams`, resolves the
  category with `fetchCategoryBySlug`, and calls `fetchProducts({ category_slug, gender })` — no more
  fetch-everything-and-filter-client-side. Fixed.
- `src/components/RelatedProducts.tsx` — now takes `categoryId`/`gender`/`excludeId` props and fetches
  real products via `fetchProducts`, excluding the current product, capped to 3. Fixed.
- `src/App.tsx` and `src/components/navbar.tsx` — now route through `/category/:gender` and
  `/category/:gender/:categorySlug` instead of the old query-string URLs. Fixed.

Round 2 is fully closed out. No outstanding items from that round.

## Round 3 scope — this round's four asks, verified as real gaps in the current code

### 1. Rich text on Description / Materials / Details / Packaging

Confirmed in `src/pages/dashboard/ProductForm.tsx` (lines ~206–218): all four fields are plain
`<textarea>` elements bound to plain string state (`description`, `materials`, `details`, `packaging`).
No formatting (bold, lists, line breaks beyond raw `\n`) is possible today, and on the public product
page (`src/pages/DetailPage.tsx`, lines ~85–88) the same four values are rendered as plain text with no
HTML interpretation — so even if HTML were typed in, it would render as literal text, not formatting.
See `13-rich-text-content-fields.md`.

### 2. Featured image + gallery images

The **backend already fully supports this** — confirmed in `server/src/routes/admin.js`: multer is
configured, `POST /admin/products/:id/images` (multipart upload, up to 10 files) and
`DELETE /admin/products/:id/images/:imageId` both exist and work, and product images are already
modeled with a `sort_order` (so "featured image" = the image with `sort_order = 0`). The gap is
entirely on the frontend: `ProductForm.tsx` has no UI at all for uploading, previewing, reordering, or
deleting product images — the only image-related field in that form today is the color swatch
`image_url` text inputs. See `14-product-image-management.md`.

### 3 & 4. Sidecart, cart page, checkout page

Confirmed: no cart-related code exists anywhere in `src/` (searched the whole tree). The product detail
page has "Buy It Now" and "Add To Cart" buttons (`DetailPage.tsx` lines ~267, ~274) but neither has an
`onClick` handler — they do nothing. There is no cart icon in `navbar.tsx`, no cart context/state, no
`/cart` route, no `/checkout` route. This needs to be built from scratch: a slide-out sidecart, a full
`/cart` page, and a `/checkout` page, with the checkout page reusing the hero + form visual pattern
already established on `/enquire-now` (`BookAppointment.tsx`) and `/order-online` (`OrderOnline.tsx`).
See `15-cart-and-checkout.md`.

## What "cart" means here — one open decision, flagged not assumed

This is a **bespoke tailoring site** — products are made-to-measure, with size/color selection already
happening on the product page, and the existing `/order-online` page already collects fairly detailed
order requirements (tailoring for, garment type, colors, patterns, message) without a price being fixed
upfront (`price` is admin-assigned after the order comes in, per the existing `orders` table). Given
that, "checkout" here almost certainly means **"review the cart and submit it as an order enquiry"**,
not a live payment/payment-gateway checkout — there is no payment gateway anywhere in this codebase and
none was asked for. `15-cart-and-checkout.md` builds checkout as an **order-submission flow** (cart
contents → customer details form → creates records against the existing `orders` backend, extended to
carry line items), not a card-payment flow. If a real payment gateway (Razorpay/Stripe/etc.) is actually
wanted, that's a separate, larger piece of scope — flag it back before building if so.
