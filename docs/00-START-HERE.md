# Grover Bespoke — Backend Build Docs

This folder is a briefing pack for a coding IDE / AI coding agent (Cursor, Windsurf, Claude Code, etc.)
to build a real backend for the Grover Bespoke website, replacing the third-party "Stitchd" API
currently wired into the frontend.

## Read the docs in this order

1. `01-codebase-audit.md` — what exists today, file by file, and exactly what needs to change.
2. `02-remove-old-api.md` — remove the existing third-party API integration.
3. `03-database-schema.md` — MySQL schema (database name: `grover`).
4. `04-backend-api-spec.md` — REST API endpoints the backend must expose.
5. `05-auth-and-security.md` — dashboard authentication.
6. `06-dashboard-frontend-spec.md` — new/updated dashboard pages (product CRUD, inventory).
7. `07-frontend-integration-map.md` — exact files on the public site that must be rewired.
8. `08-implementation-checklist.md` — step-by-step build order, in the order the agent should work.

## The one-line brief

> Grover Bespoke is a React + Vite + TypeScript site for a bespoke tailoring brand. It currently pulls
> categories and products from a third-party API (`https://core.stitchd.co/api/v1`). Replace that with
> a self-hosted backend (Node.js + Express + MySQL recommended, using Sequelize or Prisma as ORM) backed
> by a local MySQL database named `grover`. Build REST APIs for products, categories, enquiries
> ("Enquire Now" form), orders ("Order Online" form / appointments), and admin auth. Then build out the
> existing (currently mostly static/mocked) admin dashboard so it can fully manage products — add, edit,
> delete, activate/deactivate, and manage stock — plus view/manage the enquiries and orders that come in
> from the public site forms. Inventory tracking should be optional per product: a product can either
> track a numeric stock quantity, or be marked unlimited (no stock enforcement).

## Decisions already made (don't re-ask the user for these)

- Database: **MySQL**, database name **`grover`**, running locally.
- Inventory: **toggle per product** — "Track stock" (numeric quantity, decrements on order) vs
  "Unlimited" (no stock tracking/enforcement).
- Product status: **Active / Inactive** (inactive = hidden from public site, still visible in dashboard).
- Keep the existing dashboard route structure (`/dashboard`, `/dashboard/orders`,
  `/dashboard/appointments`) and add `/dashboard/products` (new) plus product add/edit routes.
- Do not change the visual design system already in place (`design-system.tsx`, Tailwind classes,
  fonts) — only change data wiring, forms' submit behavior, and add the missing product management UI
  in the same visual language as the existing dashboard pages (`Orders.tsx`, `Appointments.tsx`).
