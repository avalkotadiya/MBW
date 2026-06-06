# Mishree Brass Works — Storefront

A production-grade, headless e-commerce storefront for **Mishree Brass Works (MBW)** —
handcrafted brass & panchdhatu spiritual décor from Jamnagar, Gujarat.

- **Frontend:** Next.js (App Router) + TypeScript (strict) + Tailwind CSS v4
- **Commerce:** Shopify Storefront API (GraphQL) — catalog, cart, customers
- **Admin:** native Shopify Admin (no custom admin UI)
- **Checkout:** Shopify-hosted (Path A) with Razorpay configured inside Shopify
- **Hosting:** Vercel

> Build status: **All phases shipped (Phase 7 — hardening complete).** See the
> [deployment runbook](docs/runbook.md), [Roadmap](#roadmap), and [`docs/decisions.md`](docs/decisions.md).

## Prerequisites

- Node.js `>= 20` (a `.nvmrc` pins 22; this repo is developed on Node 24)
- npm

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in values as each phase needs them
npm run dev                  # http://localhost:3000
```

Phase 0 runs **without any credentials** — `.env.local` is only required from
Phase 1 onward (Shopify). Never commit `.env.local`.

## Scripts

| Script               | Purpose                                  |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Start the dev server                     |
| `npm run build`      | Production build                         |
| `npm run start`      | Serve the production build               |
| `npm run lint`       | ESLint (flat config, `next` + Prettier)  |
| `npm run typecheck`  | `tsc --noEmit` (strict)                  |
| `npm run codegen`    | Generate Shopify Storefront types        |
| `npm run test`       | Vitest (unit)                            |
| `npm run format`     | Prettier write                           |

## Project structure

```text
app/                  # App Router routes, layout, sitemap/robots
components/
  ui/                 # primitives (Button, Container)
  layout/             # Header, Footer, MegaNav, MobileNav
  sections/           # page sections (Phase 1+)
  product/            # product UI (Phase 1+)
  seo/                # JsonLd helper
lib/
  shopify/            # single typed Storefront client + GraphQL ops (Phase 1)
  payments/           # PaymentProvider abstraction (Path A live, Path B later)
  seo/                # metadata + JSON-LD builders
  utils/              # cn, money, Zod-validated env
  config/             # site config (nav, brand, social)
types/                # shared + generated Shopify types
docs/                 # architecture decisions
scripts/video/        # standalone ffmpeg watermarking tool (not in the build)
public/               # static assets (logo, etc.)
```

## Environment variables

Every variable is documented with dummy values in
[`.env.example`](.env.example), grouped by the phase that first needs it. Public
values use the `NEXT_PUBLIC_` prefix; everything else is server-only. With
Path A checkout, **no Razorpay keys live in this app** — Razorpay is configured
inside Shopify as a third-party gateway.

## Design system

"Ivory & Saffron" — light-first and premium, with deep maroon/ink sections for
drama. Tokens live in [`app/globals.css`](app/globals.css) (`@theme`) and map to
Tailwind utilities (`bg-ivory`, `text-brass`, `font-display`, …). Display font:
Fraunces; body: Inter (via `next/font`).

## Shopify data layer

All Storefront access goes through one lazy, typed client in
[`lib/shopify/`](lib/shopify/). GraphQL operations are co-located `#graphql`
fragments/queries; run `npm run codegen` (after editing them) to regenerate
`types/storefront.*.d.ts` from Shopify's public schema proxy — **no credentials
needed for codegen**. Responses are mapped into clean domain types
([`types/catalog.ts`](types/catalog.ts)) so the UI never touches raw API shapes.
Catalog pages use route-level ISR (`export const revalidate`) and degrade
gracefully before the store is connected.

## Cart, offers & search

The cart uses the Storefront Cart API. The cart id is kept in an httpOnly cookie;
mutations run through server actions ([`lib/cart/actions.ts`](lib/cart/actions.ts)) and a
client [`CartProvider`](components/cart/cart-provider.tsx) hydrates from `/api/cart` (so
catalog pages stay static). Checkout hands off to the cart's `checkoutUrl` (Path A).

The prepaid/COD incentive ([`lib/offers/`](lib/offers/)) is a configurable, unit-tested,
display-only rule reconciled to a real Shopify discount at checkout (Phase 3). Search sits
behind a [`SearchProvider`](lib/search/) interface so Algolia/Meilisearch can drop in later.
WhatsApp inquiry deep links are built in [`lib/whatsapp.ts`](lib/whatsapp.ts) (needs
`NEXT_PUBLIC_WHATSAPP_PHONE`).

## Checkout & revalidation

Checkout uses **Path A** (Shopify-hosted): [`checkoutAction`](lib/cart/actions.ts) routes
through the [`PaymentProvider`](lib/payments/) abstraction and redirects to the cart's
`checkoutUrl`. Discounts are reconciled by applying **real Shopify discount codes** to the
cart, so the cart shows Shopify's authoritative totals (guaranteed to match checkout). The
prepaid/COD incentive stays as cart messaging and is enforced by a Shopify automatic discount
/ Function based on the payment method chosen at checkout. There is no custom thank-you page —
on Path A the post-purchase page is Shopify-hosted.

A single webhook receiver, [`/api/webhooks/shopify`](app/api/webhooks/shopify/route.ts),
verifies the HMAC with `SHOPIFY_WEBHOOK_SECRET` and triggers on-demand `revalidatePath` for
products/collections/orders. Configure these topics in Shopify Admin → Settings → Notifications
(or via the Admin API): `products/update`, `products/delete`, `collections/update`,
`orders/create`, all pointing at `<site>/api/webhooks/shopify`.

## Accounts, wishlist & reviews

- **Auth** uses the classic Storefront customer flow (email/password → token cookie). If your
  store uses Shopify's *new customer accounts*, login/register need the Customer Account API
  (OAuth) instead — it can be swapped behind the same session/actions seam. Pages: `/account`,
  `/account/login`, `/account/register`.
- **Wishlist** is localStorage for guests and syncs to a customer metafield (`mbw.wishlist`)
  when logged in (merged on login). The guest path needs no setup.
- **Reviews** are `product_review` metaobjects — read via the Storefront API, submitted via the
  Admin API; the PDP renders them with `AggregateRating` JSON-LD.

**Shopify setup required (your side):**

1. A custom-app **Admin API token** (`SHOPIFY_ADMIN_API_ACCESS_TOKEN`) with scopes
   `read_customers, write_customers, read_metaobjects, write_metaobjects`.
2. A **metaobject definition** `product_review` with fields `rating` (integer),
   `author` (single-line text), `body` (multi-line text), `product` (product reference).
   Enable the **Publishable** capability for built-in review moderation.
3. **Classic customer accounts** enabled (Settings → Customer accounts) for the current
   login flow.

## Content: festivals, Instagram & blog

- **Festival landing pages** are config-driven ([lib/festivals/config.ts](lib/festivals/config.ts)):
  add a festival pointing at a collection handle and a themed, SEO-tagged page appears at
  `/festivals/<handle>`. Diwali, Mahashivratri, and Navratri ship by default.
- **Instagram feed** on the home page is provider-backed ([lib/instagram/](lib/instagram/)) —
  curated posts by default (with optional product tagging via `productHandle`), with a seam to
  plug the Instagram Graph API later. It renders nothing until posts are configured.
- **Blog** reads Shopify articles (Storefront API) at `/blog` and `/blog/[handle]` with
  `BlogPosting` JSON-LD. Set `SHOPIFY_BLOG_HANDLE` if your blog isn't the default `news`.

## Admin dashboard

A custom, **password-gated** product-management dashboard at `/admin` (separate from Shopify
Admin — it complements it via the Admin API). Set `ADMIN_ACCESS_PASSWORD`, then sign in at
`/admin/login`; root middleware protects every `/admin` route.

- **Products** (`/admin/products`): search, status filter, inventory/price/status columns, paging.
- **Editor** (`/admin/products/[id]`): edit details, status, tags; per-variant price; add/remove images.
- **Create** (`/admin/products/new`).
- **Bulk import** (`/admin/import`): paste CSV → dry-run preview → import. Or use the CLI:
  `node --env-file=.env.local scripts/import-products.mjs products.csv --dry-run`.

Admin writes use the Shopify Admin API (`SHOPIFY_ADMIN_API_ACCESS_TOKEN`, scopes
`read_products, write_products`). **This project uses no AI services.**

## Security, performance & analytics

- Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`) are set in [next.config.mjs](next.config.mjs); a strict CSP is a
  recommended follow-up.
- Error boundaries: [app/error.tsx](app/error.tsx) and [app/global-error.tsx](app/global-error.tsx);
  mini-cart and mobile nav close on `Escape` and lock body scroll.
- Preconnect to the Shopify CDN, `next/image`, `next/font`, and route-level ISR keep the
  storefront fast — run Lighthouse on a Vercel preview to confirm ≥90 mobile.
- Optional analytics ([components/analytics.tsx](components/analytics.tsx)): set
  `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_GA_ID`.

See the **[deployment runbook](docs/runbook.md)** for the full setup + verification checklist.

## Deployment (Vercel)

1. Import the repo into Vercel (framework auto-detected as Next.js at the root).
2. Add the environment variables from `.env.example` in **Project → Settings →
   Environment Variables**.
3. Vercel builds and deploys on push; every PR gets a preview deployment.

CI (`.github/workflows/ci.yml`) runs lint, tests, build, and type-check.

## Video tooling

The MP4 watermarking workflow lives in [`scripts/video/`](scripts/video/) with
its own dependencies — see its README. Large media files (`*.mp4`) are
git-ignored; host the final product video on a CDN for production.

## Roadmap

- **Phase 0 — Scaffold** ✅ — tooling, design tokens, base layout, CI
- **Phase 1 — Catalog** ✅ — typed Storefront client + codegen, home/collection/PDP, SEO + JSON-LD, sitemap
- **Phase 2 — Cart & search** ✅ — Storefront cart + mini-cart, prepaid offers, search, WhatsApp inquiry
- **Phase 3 — Checkout** ✅ — Path A handoff + discount reconciliation, revalidation webhook
- **Phase 4 — Accounts** ✅ — customer auth, wishlist (metafield + guest), reviews (Shopify metaobjects)
- **Phase 5 — Content** ✅ — festival landing pages, Instagram feed, blog with schema
- **Phase 6 — Internal tools** ✅ — admin product-management dashboard + CSV → Admin importer (no AI)
- **Phase 7 — Hardening** ✅ — security headers, a11y, error boundaries, analytics, runbook
