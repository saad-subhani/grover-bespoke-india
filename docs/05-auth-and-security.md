# Admin Auth & Security

## Replace the current fake auth

`src/pages/dashboard/Login.tsx` currently hardcodes `admin@grover.com` / `admin123` and just writes
`localStorage.setItem("dashboard_auth", "true")`. This must be fully replaced:

1. Backend: `admins` table (see `03-database-schema.md`), passwords hashed with **bcrypt**
   (`bcrypt.hash(password, 10)` or higher).
2. Backend: `POST /admin/login` verifies credentials, issues a **JWT** (short-lived access token, e.g.
   2–8 hours; optionally a longer-lived refresh token if you want "Remember me" — the login form already
   has a "Remember me" checkbox in the UI that isn't wired up).
3. Frontend: on successful login, store the JWT (prefer an **httpOnly cookie** set by the backend over
   `localStorage`, to reduce XSS token-theft risk; if the IDE/agent prefers `localStorage` for
   simplicity that's acceptable for a v1 internal admin tool, but note the tradeoff in code comments).
4. Frontend: replace the `dashboard_auth` localStorage boolean check with a real "is token present and
   valid" check. Add a route guard/wrapper (e.g. `<ProtectedRoute>`) around `/dashboard`,
   `/dashboard/orders`, `/dashboard/appointments`, `/dashboard/products` that redirects to
   `/dashboard/login` if unauthenticated, and calls `GET /admin/me` to restore session on refresh.
5. Backend: protect all `/admin/*` routes with middleware that verifies the JWT and rejects with `401`
   if missing/invalid/expired.
6. Logout: clear the token client-side (and call `POST /admin/logout` if using server-side session
   tracking) and redirect to `/dashboard/login`.

## Other security basics for this build

- Rate-limit `POST /enquiries` and `POST /orders` (public, unauthenticated forms) to prevent spam/abuse
  — e.g. `express-rate-limit`.
- Validate and sanitize all public form input server-side (never trust client-side "required" attributes
  alone).
- Use parameterized queries / the ORM's query builder everywhere — never string-concatenate SQL.
- Store DB credentials and JWT secret in a `.env` file (see `08-implementation-checklist.md`), never
  commit it — add `.env` to `.gitignore` if not already covered.
- File uploads (product images): validate file type/size server-side, store outside of any
  publicly-guessable admin path, and serve via a static file route or object storage.
