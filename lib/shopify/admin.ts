import { requireServerEnv } from "@/lib/utils/env";

const ADMIN_API_VERSION = process.env.SHOPIFY_ADMIN_API_VERSION ?? "2025-10";

/**
 * Minimal Shopify Admin API client for the few server-side writes the storefront
 * needs (customer wishlist metafields, review metaobjects). Operations are
 * hand-typed at the call site. Credentials are read lazily; server-only.
 */
export async function adminFetch<TData>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<TData> {
  const host = requireServerEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN").replace(/^https?:\/\//, "");
  const token = requireServerEnv("SHOPIFY_ADMIN_API_ACCESS_TOKEN");
  const endpoint = `https://${host}/admin/api/${ADMIN_API_VERSION}/graphql.json`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Shopify Admin API request failed: ${response.status} ${response.statusText}`);
  }

  const json = (await response.json()) as { data?: TData; errors?: { message: string }[] };
  if (json.errors && json.errors.length > 0) {
    throw new Error(`Shopify Admin API returned errors: ${json.errors.map((e) => e.message).join("; ")}`);
  }
  if (!json.data) {
    throw new Error("Shopify Admin API returned no data.");
  }
  return json.data;
}
