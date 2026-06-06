# Mishree Brass Works — Storefront

A production-grade, headless e-commerce storefront for **Mishree Brass Works (MBW)** —
handcrafted brass & panchdhatu spiritual décor from Jamnagar, Gujarat.

- **Frontend:** Next.js (App Router) + TypeScript (strict) + Tailwind CSS v4
- **Commerce:** Shopify Storefront API (GraphQL) — catalog, cart, customers
- **Admin:** native Shopify Admin (no custom admin UI)
- **Checkout:** Shopify-hosted (Path A) with Razorpay configured inside Shopify
- **Hosting:** Vercel

> Build status: **Phase 3 — checkout (Path A).** Accounts & engagement next (Phase 4).
> See [Roadmap](#roadmap) and [`docs/decisions.md`](docs/decisions.md).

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
- **Phase 4 — Accounts** — customer auth, wishlist, reviews (Shopify metaobjects)
- **Phase 5 — Content** — festival landing pages, Instagram, blog
- **Phase 6 — Internal tools** — AI description generator, CSV → Admin importer
- **Phase 7 — Hardening** — performance, a11y, analytics, runbook
