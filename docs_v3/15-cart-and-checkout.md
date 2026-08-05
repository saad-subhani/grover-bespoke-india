# 15 — Sidecart, Cart Page, and Checkout

None of this exists today (confirmed in `12-verification-and-scope.md`). This is new build, not a fix.
Read the note in `12-verification-and-scope.md` about what "checkout" means here before starting — this
spec builds checkout as an **order-submission flow into the existing `orders` backend**, not a payment
gateway.

## 1. Cart state — a `CartContext`

New file: `src/context/CartContext.tsx`. Use React's built-in Context + `useReducer` — no need to add
Zustand/Redux for something this scoped (the project has no state library today; don't introduce one for
this alone).

```ts
interface CartItem {
  productId: number;
  slug: string;
  name: string;
  image_url: string | null;
  price: number;
  currency: string;
  colorId: number | null;
  colorName: string | null;
  sizeId: number | null;
  sizeLabel: string | null;
  quantity: number;
  inventoryMode: "unlimited" | "tracked";
  availableStock: number | null; // snapshot at add-to-cart time, for soft quantity capping
}
```

- Cart key: a line is unique per `(productId, colorId, sizeId)` — adding the same product+color+size
  again increases quantity instead of creating a duplicate line; a different color/size is a separate
  line.
- Persist to `localStorage` (key: `grover_cart`) so the cart survives a page refresh — this is a real
  site, not an in-memory-only artifact, so `localStorage` is the right call here (unlike the artifact
  sandbox restriction elsewhere in this project — that restriction doesn't apply to the actual deployed
  site).
- Actions: `addItem`, `removeItem`, `updateQuantity`, `clearCart`.
- Derived values: `itemCount`, `subtotal` (sum of `price * quantity`, grouped by currency — assume a
  single currency, INR, throughout; don't over-engineer multi-currency).
- Quantity capping: when `inventoryMode === "tracked"`, don't let `updateQuantity`/`addItem` push
  quantity above `availableStock`. When `unlimited`, no cap (still apply a sane UI ceiling like 20 to
  prevent fat-finger input, but that's a UX nicety not a hard business rule).
- Wrap `CartProvider` around the app in `src/App.tsx` (inside `BrowserRouter`, above the routes) so both
  the navbar's cart icon and every page can read/update cart state.

## 2. Wire up "Add To Cart" / "Buy It Now" on `DetailPage.tsx`

Both buttons exist today with no handler (lines ~267, ~274). Wire them:

- **Add To Cart**: build a `CartItem` from the current product + `selectedColor` + `selectedSize` +
  a quantity selector (there's likely already a quantity stepper on this page given the `Minus`/`Plus`
  icons imported — reuse it; if there isn't one yet, add a simple `- [qty] +` control near the buttons),
  call `cart.addItem(...)`, then open the sidecart (see below) so the user gets immediate feedback
  rather than a silent state change.
- **Buy It Now**: same as Add To Cart, but immediately navigate to `/checkout` instead of opening the
  sidecart — a single-item express path straight to checkout.
- Respect `isOutOfStock` (already computed on this page) — both buttons should already be disabled in
  that case; if they aren't currently disabled, wire that in too.

## 3. Sidecart (slide-out drawer)

New component: `src/components/SideCart.tsx`. Controlled via context or a small amount of state lifted
to `App.tsx`/a `UIContext` (`isSideCartOpen`, `openSideCart`, `closeSideCart`) — simplest is to fold this
into the same `CartContext` as a couple of extra fields, avoiding a second context for one boolean.

- Slides in from the right, overlay/backdrop behind it (use `framer-motion`, already a dependency, for
  the slide/fade — matches the animation library already used throughout the site).
- Header: "Your Cart (N)" + close button.
- Body: list of `CartItem`s — image, name, color/size, price, quantity stepper, remove button. Empty
  state ("Your cart is empty" + a "Continue Shopping" link to `/category/men` or similar) when there are
  no items.
- Footer: subtotal, a **"View Cart"** button (→ `/cart`) and a **"Checkout"** button (→ `/checkout`).
  Disable/hide checkout actions when the cart is empty.
- Trigger: a cart icon (e.g. `ShoppingBag` from `lucide-react`, already a dependency) added to
  `src/components/navbar.tsx`, with a small badge showing `itemCount`, `onClick` opens the sidecart.
  Add it to both the desktop and mobile nav markup (the navbar already has separate desktop/mobile
  blocks — follow that existing pattern).

## 4. Cart page (`/cart`)

New file: `src/pages/Cart.tsx`, new route in `src/App.tsx`. Full-page version of the sidecart contents —
use it for anyone who wants to review/edit at leisure rather than in the drawer.

- Reuse `Navbar` + `Footer` like every other page.
- A `PageHeader` (from `design-system.tsx`, same component used on `/enquire-now`/`/order-online`) with
  something like `eyebrow="Home / Cart"`, `title="Your Cart"`.
- Line-item table/list: image, name, color, size, unit price, quantity stepper, line total, remove.
- Order summary panel: subtotal, and a **"Proceed to Checkout"** button (→ `/checkout`), disabled with
  an explanatory empty-state when the cart has no items (don't just hide the button with no
  explanation — tell the person their cart is empty and link them back to browse, same pattern as the
  sidecart's empty state).
- No shipping/tax line items unless the business actually has defined rules for these — since there's no
  payment gateway and pricing is admin-confirmed after order submission anyway (see checkout below),
  keep this to subtotal only; don't invent shipping costs or tax math that isn't backed by real business
  rules.

## 5. Checkout page (`/checkout`)

New file: `src/pages/Checkout.tsx`, new route in `src/App.tsx`. This is the piece you specifically asked
to match the visual pattern of `/enquire-now` and `/order-online`:

- **Hero section**: reuse the same `PageHeader` pattern those two pages use (check
  `BookAppointment.tsx`/`OrderOnline.tsx` for the exact hero markup/copy structure and mirror it —
  eyebrow breadcrumb, title, short subtitle, consistent spacing/typography with the rest of the site).
- **Layout**: two-column like `OrderOnline.tsx` typically does for a form-heavy page — form on one side,
  order summary (cart contents + subtotal, read-only at this point, with a "back to cart" link) on the
  other. Match the existing form field styling (`Field` component from `design-system.tsx`, same input/
  label treatment as `BookAppointment.tsx`/`OrderOnline.tsx` use) rather than inventing new form styles.
- **Fields** (customer/shipping details — same shape of fields as `OrderOnline.tsx` already collects,
  since this is functionally the same "customer submits an order for us to follow up on" pattern):
  - First name, Last name (required)
  - Email (required)
  - Contact number (required)
  - Address (required)
  - Order notes / message (optional textarea) — for anything the customer wants to add
- **Submit behavior**: on submit, call a new API function `submitCheckout(payload)` (add to
  `src/services/api.ts`) that posts the cart's line items + customer details to the backend (see section
  6). On success: clear the cart, redirect to a simple `/checkout/confirmation` (or an inline success
  state on the same page — either is fine, pick one) showing an order reference number, matching the
  confirmation pattern already used after submitting the Enquire Now / Order Online forms.
- **Empty cart guard**: if someone lands on `/checkout` with an empty cart (direct URL, refresh after
  clearing, etc.), redirect to `/cart` rather than showing a broken empty form.

## 6. Backend changes needed

The existing `orders` table is shaped around the free-form **"Order Online" custom-order form**
(`tailoring_for`, `interested_in`, `colors`, `patterns` as loose string arrays — no actual product
references, no quantities, no fixed price up front). Cart checkout is a different, more structured shape
(specific products, specific quantities, specific chosen color/size, a computed subtotal) — don't force
it into the existing columns. Extend instead:

### Add a `source` column to `orders`

```prisma
model Order {
  ...
  source String @default("custom_form") @db.VarChar(20) // "custom_form" | "cart_checkout"
  ...
}
```

Existing rows default to `"custom_form"` (via Prisma's `@default`, no data migration needed for existing
rows). New checkout submissions set `source = "cart_checkout"`.

### New `order_items` table

```prisma
model OrderItem {
  id          Int      @id @default(autoincrement())
  orderId     Int      @map("order_id")
  productId   Int?     @map("product_id") // nullable in case a product is later deleted
  productName String   @map("product_name") @db.VarChar(200) // snapshot at time of order
  colorName   String?  @map("color_name") @db.VarChar(80)
  sizeLabel   String?  @map("size_label") @db.VarChar(20)
  unitPrice   Decimal  @map("unit_price") @db.Decimal(10, 2)
  quantity    Int
  lineTotal   Decimal  @map("line_total") @db.Decimal(10, 2)

  order   Order    @relation(fields: [orderId], references: [id])
  product Product? @relation(fields: [productId], references: [id])

  @@map("order_items")
}
```

Snapshot `productName`/`colorName`/`sizeLabel`/`unitPrice` onto the line item at order time (don't rely
on always joining back to `products` for display — prices and names can change later, and the order
record should reflect what was actually ordered, not the product's current state).

### New endpoint: `POST /orders/checkout`

Separate from the existing `POST /orders` (which stays exactly as-is for the Order Online form). New
handler in `server/src/routes/public.js`:

- Body: customer fields (`firstName`, `lastName`, `email`, `contactNumber`, `address`, `message`) +
  `items: [{ productId, quantity, colorName?, sizeLabel? }]`.
- Server-side, for each item: look up the current product (price, name, stock) — **never trust the
  client-sent price**, always price from the database at submission time. If `inventory_mode ===
  'tracked'`, validate `quantity <= stock_quantity` and return a `409`-style error naming which item is
  short on stock if not (don't silently clamp — tell the customer).
  - Optional but recommended: decrement `stock_quantity` for tracked products on successful order
    creation, inside a transaction with the order/order_items creation, so stock reflects reality after
    checkout. If this is added, also add it to the existing `POST /orders` create path only if that path
    should also affect stock — likely not, since that form doesn't reference specific products at all;
    only the new cart checkout path touches stock.
- Create the `Order` (with `source: "cart_checkout"`, `status: "pending"`, `price` = computed sum of
  line totals) and its `OrderItem` rows in a single Prisma transaction (`prisma.$transaction`).
- Return `201` with the created order's id/reference, same response shape as the existing `POST /orders`.

### Admin dashboard — `Orders.tsx` update

Since `orders` now has two `source` values, the admin orders list/detail view should:

- Show a badge/label distinguishing `"Custom Enquiry"` (`custom_form`) vs `"Cart Order"`
  (`cart_checkout`) per row.
- When viewing/expanding a `cart_checkout` order, show its `order_items` (product, color, size, qty,
  line total) instead of (or in addition to) the `tailoringFor`/`interestedIn`/`colors`/`patterns`
  fields, which will be empty/irrelevant for this source.
- Add `GET /admin/orders/:id` response to include `items[]` when present (extend the existing handler in
  `server/src/routes/admin.js`).

## 7. `src/services/api.ts` additions

```ts
export async function submitCheckout(payload: {
  firstName: string; lastName?: string; email: string; contactNumber: string;
  address: string; message?: string;
  items: { productId: number; quantity: number; colorName?: string; sizeLabel?: string }[];
}): Promise<{ id: number; reference: string }>
```

Same fetch/error-handling pattern already used by `submitOrder`/`submitEnquiry` in this file — mirror it,
don't reinvent the error handling shape.
