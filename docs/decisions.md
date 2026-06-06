# Architecture decisions

A lightweight log of the choices that shape this project. Newest first.

## ADR-0005 — Project layout: storefront at repo root

**Status:** accepted (Phase 0)

The Next.js storefront lives at the repository root (cleanest Vercel auto-detection).
The pre-existing ffmpeg video-tooling was relocated to `scripts/video/` with its own
`package.json`; the brand logo moved to `public/logo.png`, the branded product video to
`public/videos/`, and the raw source to `assets/video/`. Large media (`*.mp4`) is
git-ignored and should be served from a CDN in production.

## ADR-0004 — Brand design direction: "Ivory & Saffron"

**Status:** accepted (Phase 0)

Light-first palette (ivory background, ink text, brass-gold accents, maroon CTAs) with
deep maroon/ink sections for heroes and festival pages. Display font Fraunces, body
Inter. Tokens are defined in `app/globals.css` via Tailwind v4 `@theme`. Rationale:
calm, premium, mobile-friendly; brass photography reads best on a light ground.

## ADR-0003 — Product reviews: Shopify metaobjects + metafields

**Status:** accepted (implemented in Phase 4)

Reviews are stored as Shopify metaobjects with aggregate-rating metafields on products,
behind a `ReviewsProvider` interface. Rationale: zero recurring cost, single source of
truth, clean `AggregateRating` JSON-LD. A dedicated app (e.g. Judge.me) can be swapped
in later via the same interface if automated review-request emails become a priority.

## ADR-0002 — Stack: Next.js App Router, TypeScript strict, Tailwind v4, npm, Vercel

**Status:** accepted (Phase 0)

- Next.js (App Router) pinned to the 15.x line — deliberately not 16.x — for a stable,
  well-trodden toolchain (ESLint flat config + `next` plugin, `next/font`, Turbopack-ready).
- React 19, TypeScript `strict` with `noUncheckedIndexedAccess`.
- Tailwind CSS v4 (CSS-first `@theme` tokens).
- npm as the package manager (chosen over pnpm).
- Vercel for hosting.
- Zod for all external/API input validation; Vitest for unit tests.

## ADR-0001 — Checkout: Path A (Shopify-hosted)

**Status:** accepted (implemented in Phase 3)

Headless storefront builds the cart via the Storefront Cart API, then hands off to
Shopify's hosted checkout (`cart.checkoutUrl`). Razorpay is configured **inside** Shopify
as a third-party payment provider (Shopify Payments is unavailable in India), so no
Razorpay credentials live in this app.

**Why:** Shopify stays the single source of truth for orders, refunds, taxes (GST), COD,
and fraud; PCI scope is minimal; far fewer failure modes than a custom flow. COD/prepaid
offers are reconciled to real Shopify discounts via the cart's `discountCodes`.

A `PaymentProvider` abstraction (`lib/payments/`) keeps Path B (custom Razorpay → create
Shopify order via Admin API on a verified webhook) open without touching the cart/checkout
UI, should a fully bespoke checkout ever become a hard requirement.
