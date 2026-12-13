# Hosting — Free Reorder (Vercel + Neon Postgres)

This app is a Remix (Vite) Shopify app. Vercel auto-detects the Remix
framework when the GitHub repo is imported — no `vercel.json` is needed.
The `start` script in `package.json` (`remix-serve`) is only for
self-hosting and is ignored by Vercel.

## Before the first deploy — Postgres switch

Local development uses SQLite (`prisma/schema.prisma`, `file:dev.sqlite`).
Before deploying, switch the datasource to Postgres the way the other
Digitrix apps did (whatsapp-order-updates, ai-product-content-fixer,
appointment-booking, dynamic-collection-filter, license-key-delivery):
change the datasource provider to `postgresql`, add the Neon
`DATABASE_URL`, and create the initial Postgres migration
(`Session` table used by `PrismaSessionStorage`) with
`npx prisma migrate dev`. The Vercel build command below runs
`prisma migrate deploy`.

## Vercel project settings

- **Framework Preset:** Remix (auto-detected)
- **Build Command (override):** `npx prisma generate && npx prisma migrate deploy && npm run build`
- **Root Directory:** repository root

## Environment variables (Vercel → Settings → Environment Variables)

Set these for the Production **and** Preview environments (Preview too,
so Dependabot preview deployments can build — learned on
preorder-manager, 2026-12-07). Names only — never commit values.

| Name | Value source |
| --- | --- |
| `SHOPIFY_API_KEY` | The app's public `client_id` from `shopify.app.toml` (filled in once the Partner app exists and the config is linked). |
| `SHOPIFY_API_SECRET` | Partner Dashboard → Apps → Free Reorder → Settings → Client secret. Never write this value in any file or chat. |
| `SHOPIFY_APP_URL` | The Vercel deployment URL (e.g. `https://free-reorder-<...>.vercel.app` or the custom domain). Only known after the first deploy — set it, then redeploy once. |
| `SCOPES` | Copy the scopes string from `shopify.app.toml`: `read_products` |
| `DATABASE_URL` | Neon Postgres connection string for this app's Neon project/database (pooled connection string is fine). |

## After the first deploy

1. Set `SHOPIFY_APP_URL` in Vercel to the deployment URL and redeploy.
2. In the Shopify Partner Dashboard (Apps → Free Reorder → Settings), set:
   - **App URL:** the same value as `SHOPIFY_APP_URL`
   - **Allowed redirection URL(s):**
     - `<SHOPIFY_APP_URL>/auth/callback`
     - `<SHOPIFY_APP_URL>/auth/shopify/callback`
     - `<SHOPIFY_APP_URL>/api/auth/callback`
3. Install the app on the dev store (Ali Apps Test) and run a smoke test:
   open the embedded admin, add the "Free Reorder" block to the
   Customers / Account template in the theme editor, log in as a test
   customer with past orders, and check the Reorder button adds the
   available items to the cart (with out-of-stock items skipped + named).

## Notes / risks

- `shopify.app.toml` currently carries no `client_id`,
  `application_url` or `[auth]` redirect configuration, so the App URL
  and allowed redirection URLs must be set in the Partner Dashboard
  after the first deploy, and `shopify app config link` run once the
  Partner app exists.
- The block targets the classic customer account template
  (`customers/account`). New customer accounts need a separate
  customer-account extension — a planned next step, not part of the MVP.
