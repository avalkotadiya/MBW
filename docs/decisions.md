# Architecture decisions

A lightweight log of the choices that shape this project. Newest first.

## ADR-0012 — Hardening: security headers, error boundaries, pluggable analytics

**Status:** accepted (Phase 7)

Baseline security headers are set in `next.config.mjs` (`X-Content-Type-Options`,
`Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`). A strict Content-Security-Policy
is **deferred** as a follow-up — it must account for the Shopify checkout redirect, inline
JSON-LD, and any analytics script. Error boundaries (`app/error.tsx`, `app/global-error.tsx`)
plus Escape/scroll-lock on the mini-cart and mobile nav cover resilience and accessibility.
Analytics is pluggable and privacy-first (Plausible preferred, GA4 fallback) and renders
nothing until configured. Performance relies on `next/image`, `next/font`, CDN preconnect, and
route-level ISR; Lighthouse should be confirmed on a Vercel preview. No AI is used anywhere.

## ADR-0011 — No AI; custom admin product-management dashboard

**Status:** accepted (Phase 6)

The project uses **no AI services** — the previously planned AI product-description generator
and all Anthropic configuration were removed at the client's request.

Phase 6 instead delivers a custom, password-gated admin dashboard at `/admin`. This is a
deliberate change from the original "native Shopify Admin only" stance (ADR-0002 era): the
dashboard **complements** Shopify Admin via the Admin API rather than replacing it. Root
middleware gates `/admin` using an httpOnly cookie derived (SHA-256) from
`ADMIN_ACCESS_PASSWORD`. Storefront chrome is hidden on `/admin` via a client `SiteChrome`
wrapper, which avoided moving every route into a group and keeps catalog pages static. Admin
product reads/writes go through a minimal **hand-typed** Admin API client (`lib/shopify/admin.ts`),
kept separate from the codegen-typed Storefront client. The CSV importer shares a parse/plan
core between the dashboard (dry-run → apply) and a standalone Node script (`--dry-run`).

## ADR-0010 — Content: config-driven festivals, provider-backed Instagram, Shopify blog

**Status:** accepted (Phase 5)

Festival landing pages are **config-driven** (`lib/festivals/config.ts`) rather than metaobjects
— zero Shopify setup, fully type-safe, and each festival reuses an existing collection's products
behind the catalog read path. The Instagram feed sits behind a single `getInstagramPosts()` seam
(curated config now, Graph API later) and renders nothing until posts exist, so it never blocks a
build. The blog reuses the typed Storefront read path (`articles`) with `BlogPosting` JSON-LD; the
blog handle is configurable (`SHOPIFY_BLOG_HANDLE`, default `news`). All three degrade gracefully
without credentials.

## ADR-0009 — Accounts (classic Storefront), wishlist (metafield + guest), reviews (metaobjects)

**Status:** accepted (Phase 4)

Customer auth uses the **classic Storefront customer token** flow (email/password →
`customerAccessToken` in an httpOnly cookie). This works for stores on classic customer
accounts; stores using Shopify's *new customer accounts* need the Customer Account API (OAuth)
flow, to be added behind the same `lib/auth` session/actions seam if required. Auth input is
Zod-validated.

Wishlist is **localStorage-first** (works for guests) and, when logged in, syncs to a customer
metafield (`mbw.wishlist`, JSON) via the Admin API; the two merge on login. Reviews are stored
as `product_review` **metaobjects** — reads via the Storefront API (filtered by product),
writes via the Admin API (`metaobjectCreate`). The definition's *publishable* capability gives
free moderation. Review submission and guest wishlist work **without login**, so neither
hard-depends on the auth mode.

Reads use the typed Storefront client + codegen; the few Admin writes are hand-typed through a
minimal `adminFetch` (`lib/shopify/admin.ts`), needing `SHOPIFY_ADMIN_API_ACCESS_TOKEN` with
customer + metaobject read/write scopes.

## ADR-0008 — Checkout (Path A), discount reconciliation, and revalidation webhook

**Status:** accepted (Phase 3)

Checkout hands off to Shopify's hosted checkout through the `PaymentProvider` abstraction
(`lib/payments` → `checkoutAction` redirects to `cart.checkoutUrl`). Discounts are reconciled
by applying real Shopify discount codes to the cart (`cartDiscountCodesUpdate`); the cart then
shows Shopify's authoritative totals, guaranteeing parity with checkout. The prepaid/COD
incentive stays as cart messaging and is enforced by a Shopify automatic discount / Function
based on the payment method chosen at checkout (configured in Shopify Admin).

There is **no custom thank-you page** — on Path A the post-purchase page is Shopify-hosted.
A single HMAC-verified webhook (`/api/webhooks/shopify`, `SHOPIFY_WEBHOOK_SECRET`) drives
on-demand `revalidatePath` for product/collection/order events so the catalog stays fresh
between ISR windows. Path B (custom Razorpay → Admin order creation) remains possible behind
the same `PaymentProvider` seam if a bespoke checkout ever becomes a hard requirement.

## ADR-0007 — Cart: Storefront Cart API via server actions + client-hydrated provider

**Status:** accepted (Phase 2)

Cart state lives in Shopify (Storefront Cart API); the cart id is stored in an httpOnly
cookie. Mutations run through server actions (`lib/cart/actions.ts`), and a client
`CartProvider` hydrates from `/api/cart` on mount and updates from action results. This keeps
catalog pages statically rendered (no `cookies()` in the render path) while the cart stays
interactive. Checkout uses the cart's `checkoutUrl` (Path A).

The prepaid/COD offer (`lib/offers/`) is **display-only** in the cart and is reconciled to a
real Shopify discount at checkout (Phase 3) — the storefront never invents prices the hosted
checkout won't honour. Search sits behind a `SearchProvider` interface (`lib/search/`) so
Algolia/Meilisearch can replace Shopify search without UI changes.

## ADR-0006 — Catalog data: official Storefront client + codegen, with a mapper layer

**Status:** accepted (Phase 1)

Catalog access uses `@shopify/storefront-api-client` through a single lazy client
(`lib/shopify/client.ts`), with types generated by `@shopify/api-codegen-preset`
(`npm run codegen`; schema pulled from Shopify's public proxy, so no credentials are
needed to generate types). Co-located `#graphql` fragments/queries are concatenated at
call time and typed via the generated operation types.

Generated Shopify types are mapped into clean domain types (`types/catalog.ts`) in
`lib/shopify/mappers.ts`, so the UI never touches raw API shapes or Shopify's `unknown`
custom scalars (Decimal/HTML/DateTime are coerced at the boundary). Zod is reserved for
genuinely untrusted input (form / route-handler / webhook payloads in later phases)
rather than double-validating trusted, codegen-typed Shopify responses. Caching is
per-route ISR (`export const revalidate`); on-demand revalidation arrives in Phase 3.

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
