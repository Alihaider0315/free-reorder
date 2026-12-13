# Free Reorder — build report (2026-12-09)

## App #9 — MVP built + build-verified

- Scaffold: Low Stock Counter (App #7) copy, renamed throughout
  (`free-reorder`, no `client_id`, `read_products` scope, API 2026-04).
- `LowStockSettings` model removed — the app stores no merchant/customer
  data of its own (only the template `Session` model); GDPR webhooks
  kept with handlers.
- Theme app extension `extensions/free-reorder/`: "Free Reorder" block
  for the customer account template (`customers/account`).
  - Liquid renders the logged-in customer's recent orders
    (`customer.orders`, 1–5 via block setting, default 3) with line
    items, editable quantities and a Reorder button per order.
  - `assets/free-reorder.js`: checks each item's live availability via
    the public `/products/<handle>.js` feed (one cached fetch per
    handle), adds available items in a single `/cart/add.js` call, then
    sends the customer to `/cart`. Out-of-stock / missing / unreadable
    items are skipped and named in a notice; a fully-unavailable order
    shows "Nothing to add". No cookies, no tracking, no app-server call.
  - Block settings: max orders, heading, button label, quantity editing
    toggle, accent color. Design-mode hint when no customer is logged in.
- Admin home (`app._index.tsx`) rewritten as a Free Reorder quick start.
- README / CHANGELOG / HOSTING.md written for App #9 (HOSTING.md notes the
  SQLite → Postgres switch still to do before the first deploy).

## Verification (2026-12-09)

- `npm install --ignore-scripts` — PASS (1138 packages; plain install
  failed on the postinstall Prisma engine download, same VM quirk as
  2026-11-30).
- Prisma engines copied from preorder-manager's `node_modules/@prisma/engines`
  (same Prisma ^6.2.1); `PRISMA_QUERY_ENGINE_LIBRARY` /
  `PRISMA_SCHEMA_ENGINE_BINARY` env — `npx prisma generate` PASS
  (Prisma Client v6.19.3).
- `node --check extensions/free-reorder/assets/free-reorder.js` — PASS.
- `npm run build` — PASS (client + SSR bundles; only the known Polaris
  `@media (--p-breakpoints-md-up) and print` esbuild CSS warning, same as
  all other apps).

## Still pending (separate steps)

- GitHub repo + push (repo creation needs Ali's signed-in Chrome — the
  API token returns 403 for repo creation, same as App #8).
- Partner app + `client_id` link (Ali's Chrome).
- Vercel hosting + Neon Postgres (needs the datasource switch above).
- Portfolio card + dev-store test (classic customer account page,
  logged-in customer with 2+ past orders, one with an out-of-stock item).
