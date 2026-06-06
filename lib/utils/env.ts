import { z } from "zod";

/**
 * Public, build-safe environment. Validated eagerly and safe to read anywhere
 * (server or client). Service secrets are intentionally NOT validated here so
 * the app boots in Phase 0 without any credentials — each service module
 * validates its own keys lazily via {@link requireServerEnv}.
 *
 * NEXT_PUBLIC_* vars must be referenced as literal property accesses for Next.js
 * to inline them into the client bundle, hence the explicit object below.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SITE_NAME: z.string().min(1).default("Mishree Brass Works"),
  NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: z.string().optional(),
  NEXT_PUBLIC_WHATSAPP_PHONE: z.string().optional(),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().optional(),
});

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
  NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN,
  NEXT_PUBLIC_WHATSAPP_PHONE: process.env.NEXT_PUBLIC_WHATSAPP_PHONE,
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
});

/**
 * Reads a required server-side secret, throwing a clear error if it is missing.
 * Call this inside server-only modules at request time — never at import time,
 * so Phase 0 builds and boots without credentials.
 */
export function requireServerEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}. Add it to .env.local.`);
  }
  return value;
}

/**
 * Whether Shopify Storefront credentials are present. Lets catalog pages skip
 * fetches and degrade gracefully (e.g. before the store is connected) so builds
 * stay green without credentials.
 */
export function isShopifyConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
  );
}
