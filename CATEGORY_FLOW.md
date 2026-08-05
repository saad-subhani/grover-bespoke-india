# Category Click Flow & Product Filtering

## 1. What Happens When You Click a Category

1. User clicks a category card on the homepage.
2. `Categories.tsx` builds a link:
   `/business-wear?category_id=67&category_slug=flare-pants`
3. Browser navigates to `BusinessWear.tsx` with those query params.
4. `BusinessWear.tsx` reads `category_id` and `category_slug` from the URL.
5. It fetches all products, filters them, and renders the matching ones.

---

## 2. API Endpoints Used

| Purpose | Endpoint |
|---|---|
| Fetch all categories | GET /api/v1/category?page=1&limit=200&sort=created_at:desc |
| Fetch all products | GET /api/v1/product?page=1&limit=200&sort=created_at:desc&type=id |

Both are called from src/services/api.ts.
Base URL: https://core.stitchd.co/api/v1

---

## 3. How Products Filter by Category

When category_id or category_slug is present in the URL, each product is checked (any match = include):

- product_category_id === category_id         -> direct parent category match
- product_sub_category_id === category_id     -> single sub-category match
- product_sub_category_ids.includes(id)       -> multi sub-category match
- product_category_slug === category_slug     -> slug fallback
- product_sub_category_slug === category_slug -> slug fallback

If no category_id / category_slug in URL -> all products are shown.

---

## 4. Key Files

| File | Role |
|---|---|
| src/components/Categories.tsx | Renders category cards, builds the navigation link |
| src/pages/BusinessWear.tsx | Reads URL params, fetches and filters products |
| src/services/api.ts | fetchCategories() and fetchProducts() + TypeScript interfaces |
