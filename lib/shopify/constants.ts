/**
 * Storefront API version. Shopify supports each version for ~12 months —
 * verify the current stable version in the Shopify docs before Phase 1 and
 * override via SHOPIFY_STOREFRONT_API_VERSION if needed.
 */
export const SHOPIFY_STOREFRONT_API_VERSION =
  process.env.SHOPIFY_STOREFRONT_API_VERSION ?? "2025-10";

/** Shopify blog handle used for the storefront blog (default Shopify blog is "news"). */
export const SHOPIFY_BLOG_HANDLE = process.env.SHOPIFY_BLOG_HANDLE ?? "news";
