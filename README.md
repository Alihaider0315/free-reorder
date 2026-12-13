# Free Reorder — Shopify App (MVP)

Repeat customers already know what they want — but Shopify's built-in Buy
Again button is buried on individual old orders, where nobody finds it.
**Free Reorder** puts a Reorder button where customers actually look: on
their account page, next to their recent orders. One click puts the same
items back in the cart — quantities editable first, out-of-stock items
skipped with a clear notice instead of failing the whole order.

**Free and unlimited.** The dedicated reorder apps charge $5–19/month or
have no free plan for live stores at all (Reorder Hero from $6.99/mo, no
free plan; Advance Reorder's free plan is dev-stores only; the closest
incumbent with a free dashboard paywalls its reorder button at $19/mo).
This app has no caps: unlimited orders, unlimited reorders, forever.

Built by Ali Haider (Digitrix) from Shopify's official Remix app template.
App #9 in the Digitrix Shopify portfolio.

## Features (MVP)

- **Theme app extension** — `extensions/free-reorder/`: a "Free Reorder"
  app block for the customer account template. Block settings: how many
  recent orders to show (1–5, default 3), quantity editing on/off,
  button label, accent color, and a "Time to reorder?" reminder that
  appears when the customer's last order is older than a merchant-set
  number of days (default 30, 0 = off) with editable reminder text —
  no email/SMS API needed, it shows right on the account page.
- **One-click reorder** — each recent order lists its line items with
  quantities; the Reorder button checks every item's live availability
  in the public `/products/<handle>.js` feed and adds the available ones
  to the cart via `/cart/add.js`, then takes the customer to the cart.
- **Honest skipping** — items that are out of stock (or whose variant no
  longer exists) are skipped and named in a notice, so the customer
  always knows what came back and what didn't. A reorder never fails
  silently and never adds something the customer didn't ask for.
- **No tracking, no server** — the block reads the customer's own orders
  from Shopify's account page (Liquid `customer.orders`) and public
  product feeds. No cookies, no customer data stored by the app, no call
  to the app server. GDPR compliance webhooks included with handlers.
- **Scopes** — `read_products` only (see `shopify.app.toml`).

> MVP limits: the block works on the classic customer account page
> (Liquid `customers/account` template). New customer accounts use a
> different extension surface — that is the planned next step. Quantities
> are capped at the quantity originally ordered; the customer can add
> more from the cart.

## Setup (local development)

You need a **free Shopify Partner account** (partners.shopify.com) and a
development store.

```bash
npm install
# Link to the Partner app once it exists (shopify.app.toml intentionally
# carries no client_id until the Partner app is created):
npx @shopify/cli@latest app config link
npm run dev
```

Set the environment variables described in `.env.example`
(`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SCOPES`,
`DATABASE_URL` — SQLite locally).

## How the storefront block works

1. On the account page, the block renders the customer's most recent
   orders (Liquid `customer.orders`, limited by the block setting) with
   each line item's title, variant, price and an editable quantity.
2. On Reorder, the block fetches each item's `/products/<handle>.js`
   feed and checks the variant is still available.
3. Available items are added to the cart in one `/cart/add.js` call and
   the customer is sent to `/cart`. Skipped items are listed in a notice
   above the order ("Skipped: Blue Mug — out of stock").

## Project layout

- `app/routes/app._index.tsx` — admin home / quick start.
- `prisma/schema.prisma` — `Session` (template) only; the app stores no
  merchant/customer data of its own.
- `extensions/free-reorder/` — theme app extension (Liquid block + JS/CSS).
- `shopify.app.toml` — app config: name, `read_products` scope, webhooks
  (`app/uninstalled`, `app/scopes_update`) + the three GDPR compliance
  webhooks with handlers (`customers/data_request`, `customers/redact`,
  `shop/redact`).

## Before App Store submission

- Create the Partner app and fill in `client_id` (or `shopify app config link`).
- Create the GitHub repo and push this code.
- Test on the dev store: classic customer account page, logged-in customer
  with 2+ past orders (one with an out-of-stock item), quantity editing,
  mobile.

## Hosting

See **HOSTING.md** — Vercel + Neon Postgres, the same pattern as the
other Digitrix apps. (Local dev uses SQLite; switch the Prisma datasource
to Postgres before deploying, as the other apps did.)

## Tech

Remix (Vite) + Polaris + Prisma, Shopify API 2026-04,
`@shopify/shopify-app-remix`. CSS is minified with esbuild (see
`vite.config.ts`) because lightningcss cannot parse Polaris's
custom-media rules.

---

## Built by Ali Haider

Senior Full Stack Developer & WordPress expert from Karachi — founder of [Digitrix](https://digitrix.net) and [ToolsVato](https://toolsvato.com). 48+ live projects (24 WordPress/Shopify + 24 JavaScript/MERN), 9 free Shopify apps.

Hire me / see the full portfolio: [alihaiderdev.netlify.app](https://alihaiderdev.netlify.app/?utm_source=github&utm_medium=referral)
