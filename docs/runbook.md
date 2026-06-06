# Deployment runbook

End-to-end steps to configure, deploy, and verify the MBW storefront.

## 1. Prerequisites

- Node.js `>= 20` (repo developed on Node 24), npm.
- A Shopify store with the Storefront and Admin APIs.
- A Vercel account.

## 2. Shopify configuration

### 2.1 Custom app + tokens

1. Shopify Admin → **Settings → Apps and sales channels → Develop apps → Create an app**.
2. **Storefront API** access → install → copy the **Storefront access token** →
   `SHOPIFY_STOREFRONT_ACCESS_TOKEN`.
3. **Admin API** scopes (for reviews, wishlist, admin dashboard, importer):
   `read_products, write_products, read_customers, write_customers,
   read_metaobjects, write_metaobjects` → install → copy the **Admin access token** →
   `SHOPIFY_ADMIN_API_ACCESS_TOKEN`.
4. Store domain (e.g. `your-store.myshopify.com`) → `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`.

### 2.2 Payments (Path A checkout)

- Add **Razorpay** as a third-party payment provider in **Settings → Payments**
  (Shopify Payments is unavailable in India). Checkout is Shopify-hosted; the app holds no
  Razorpay keys.
- Model the prepaid/COD incentive as a Shopify **automatic discount** (or Function) so the
  cart's display offer is enforced at checkout. The storefront's prepaid copy is in
  `lib/offers/config.ts` (currently 5%).

### 2.3 Customer accounts

- Use **classic customer accounts** (Settings → Customer accounts) — the auth flow uses the
  classic Storefront customer token API. (For "new customer accounts", the login/register flow
  needs the Customer Account API / OAuth instead.)

### 2.4 Content prerequisites

- **Collections** with handles referenced by the nav/festivals: `shivling`, `ghanti`,
  `murti`, `home-temple` (adjust in `lib/config/site.ts` + `lib/festivals/config.ts`).
- **Reviews**: create a metaobject definition `product_review` with fields `rating`
  (integer), `author` (single-line text), `body` (multi-line text), `product` (product
  reference); enable the **Publishable** capability for moderation.
- **Blog**: a blog exists (default handle `news`; override with `SHOPIFY_BLOG_HANDLE`).

### 2.5 Webhooks (on-demand revalidation)

Create webhooks (Admin → Settings → Notifications, or Admin API) for `products/update`,
`products/delete`, `collections/update`, `orders/create`, pointing at
`https://<your-domain>/api/webhooks/shopify`, signed with `SHOPIFY_WEBHOOK_SECRET`.

## 3. Local development

```bash
npm install
cp .env.example .env.local   # fill values
npm run codegen              # regenerate Shopify types (after editing GraphQL ops)
npm run dev                  # http://localhost:3000
```

Quality gates: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.

## 4. Admin dashboard

- Set `ADMIN_ACCESS_PASSWORD` (use a **strong** value in production).
- Sign in at `/admin/login`; manage products at `/admin`.
- Bulk import: `/admin/import` (dry-run → apply), or
  `node --env-file=.env.local scripts/import-products.mjs products.csv --dry-run`.

## 5. Deploy to Vercel

1. Import the GitHub repo (framework auto-detected: Next.js, root directory).
2. **Project → Settings → Environment Variables**: add every value from `.env.example`
   (Production + Preview). Set `NEXT_PUBLIC_SITE_URL` to the production URL.
3. Deploy. Each PR gets a preview; `main` deploys to production.
4. CI (`.github/workflows/ci.yml`) runs lint, tests, build, and type-check on every push/PR.

## 6. Post-deploy verification

- [ ] Home, a collection, and a PDP render real products.
- [ ] Add to cart → mini-cart → Checkout redirects to Shopify (with Razorpay available).
- [ ] Apply a discount code in the cart; totals match checkout.
- [ ] Search returns results; WhatsApp inquiry link opens (set `NEXT_PUBLIC_WHATSAPP_PHONE`).
- [ ] Register/login; wishlist persists; submit a review (appears after moderation).
- [ ] `/festivals/diwali`, `/blog` render.
- [ ] `/admin` is gated and product edits/imports work.
- [ ] Trigger a product update → webhook revalidates the PDP.
- [ ] `sitemap.xml` and `robots.txt` resolve; Product/Article/Breadcrumb JSON-LD validates
      (Google Rich Results Test).
- [ ] **Lighthouse (mobile)** ≥ 90 for Performance / SEO / Accessibility / Best Practices on
      home + PDP.

## 7. Notes

- This project uses **no AI services**.
- Security headers are set in `next.config.mjs`; a strict CSP is a recommended follow-up.
- Analytics: set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_GA_ID` (optional).
