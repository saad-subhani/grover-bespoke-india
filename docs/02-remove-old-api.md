# Step 1: Remove the Existing Third-Party API

Do this **before** writing any new backend code, so there's no confusion about which API is live.

## 1. Delete the third-party integration

- File: `src/services/api.ts`
  - Remove the `API_BASE = 'https://core.stitchd.co/api/v1'` constant and both functions
    (`fetchCategories`, `fetchProducts`) entirely.
  - Keep the file (or replace its contents) as the **single place** the frontend talks to our own new
    backend — see `07-frontend-integration-map.md` for what goes here instead.

## 2. Remove all references to the old functions/types

Search the whole `src/` folder for these and replace each usage per `07-frontend-integration-map.md`:

- `fetchCategories` — used in `src/pages/Collection.tsx`
- `fetchProducts` — used in `src/pages/BusinessWear.tsx`
- `type Category` — imported in `src/components/Categories.tsx`, `src/pages/Collection.tsx`
- `type Product` — imported in `src/pages/BusinessWear.tsx`

Do a project-wide search for the string `stitchd` and `core.stitchd.co` to make sure no other stray
references exist (e.g. in comments, docs, or leftover text files at the project root such as
`Stitchd_APIs_By_Category.txt` and `refined app.tsx code.txt` — these two root-level files are old
scratch/reference files from the previous API integration and are safe to delete once the new backend
is live).

## 3. Do not remove

- `src/pages/dashboard/data/orders.json` and `appointments.json` — keep these temporarily as **seed
  data references** (field-shape reference) when writing the MySQL seed script, then they can be
  deleted once the DB is seeded and the dashboard pages are wired to the real API.

## 4. Confirm no other network calls exist

`grep -r "fetch(" src/` and `grep -r "axios" src/` to confirm the only outbound calls in the codebase
were the two functions above, plus the Google Maps `<iframe>` embeds (leave those — they're just map
embeds, not data APIs) and WhatsApp `wa.me` link (leave — it's a static deep link, not an API call).
