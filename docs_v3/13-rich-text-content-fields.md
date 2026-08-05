# 13 — Rich Text on Product Content Fields

Applies to: `description`, `materials`, `details`, `packaging` on the product model (already exist as
`TEXT` columns in `products` table — no schema change needed, see note below).

## Editor choice

Use **Tiptap** (built on ProseMirror) — it's the standard React rich-text editor, has a clean headless
API, and keeps the bundle lean by only including the extensions actually needed here (bold, italic,
bullet list, numbered list, paragraph breaks — this is product copy, not a full blog CMS, so keep the
toolbar minimal on purpose). Alternative if the IDE prefers less setup: **React Quill** (faster to wire
up, slightly heavier, older API) — either is acceptable, Tiptap is the stronger default.

Do not build a custom `contentEditable` implementation — this is exactly the kind of thing a library
should handle (selection state, undo/redo, paste sanitization, etc.).

## Storage format

Store the editor output as **sanitized HTML** in the existing `TEXT` columns
(`description`/`materials`/`details`/`packaging`) — no schema migration required, these columns already
accept arbitrary text/HTML. Two things must happen around this:

1. **Sanitize on the backend before saving**, not just on the frontend. Use a library like
   `sanitize-html` (Node) in `server/src/routes/admin.js`'s product create/update handlers — strip any
   `<script>`, event handler attributes (`onclick`, etc.), and anything outside a small allow-list
   (`p`, `br`, `strong`, `em`, `ul`, `ol`, `li`, `h3`, `h4`, `a` if links are wanted). This matters
   because this HTML gets rendered back out with `dangerouslySetInnerHTML` on the public site (see
   below) — never trust admin input to be safe by default, even though it's an authenticated admin
   route.
2. **Render with `dangerouslySetInnerHTML` on the public product page**, since the stored value is now
   real HTML, not plain text. Currently in `src/pages/DetailPage.tsx` these four fields are rendered as
   plain text (`{content}` inside JSX, so any HTML characters would show as literal text, not render).
   That must change.

## Dashboard (`src/pages/dashboard/ProductForm.tsx`) changes

- Replace the four `<textarea>` elements (currently plain `value`/`onChange` bound to string state) with
  a shared `<RichTextEditor value={...} onChange={...} />` component, built once and reused four times.
- Keep the same visual container styling already used around the textareas (`rounded-lg border
  border-gray-200 ... focus:border-gray-400`) so the editor doesn't look out of place next to the rest
  of the form — style Tiptap's content area to match, and keep the toolbar small/inline above the
  content area, consistent with the form's existing compact spacing.
- Toolbar: Bold, Italic, Bullet list, Numbered list is enough for all four fields — this is tailoring
  product copy (fabric composition, care instructions, packaging notes), not long-form writing. Don't
  over-build this into a full CMS editor.
- On submit, the component's HTML output goes into the same `description`/`materials`/`details`/
  `packaging` fields already being sent to `POST /admin/products` / `PUT /admin/products/:id` — no
  change needed to the submit payload shape, only to what generates the string.

## Public site (`src/pages/DetailPage.tsx`) changes

- The existing `infoSections` array construction:
  ```tsx
  { title: "Description", content: product.description },
  { title: "Materials", content: product.materials },
  { title: "Details", content: product.details },
  { title: "Packaging", content: product.packaging },
  ```
  stays the same shape, but wherever `content` is rendered inside the accordion/section body, switch
  from plain text rendering to:
  ```tsx
  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: content ?? "" }} />
  ```
  (adjust the exact className to match whatever text styling already exists there — the point is
  swapping plain-text output for HTML output, not necessarily adopting Tailwind's `prose` plugin if it
  isn't already in the project; check `package.json`/`tailwind.config` for `@tailwindcss/typography`
  before assuming it's available, and if not, either add it or hand-style `p`/`ul`/`li`/`strong`/`em`
  inside that container to match the site's existing type scale.)
- Since the backend already sanitizes on save (see above), this render is safe — but still only ever
  `dangerouslySetInnerHTML` content that came from this specific sanitized field, never raw user input
  from anywhere else in the app (enquiry/order form messages, etc. must stay plain-text rendered, since
  those are public-submitted, unsanitized-for-HTML-rendering-purposes strings).

## Backend note

No Prisma schema change needed — `description`, `materials`, `details`, `packaging` are already
`String? @db.Text`, which comfortably holds HTML. Only add the `sanitize-html` dependency and call it in
the two product write handlers (`POST /admin/products`, `PUT /admin/products/:id`) in
`server/src/routes/admin.js` before the `prisma.product.create`/`update` calls.
