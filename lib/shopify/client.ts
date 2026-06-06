import { createStorefrontApiClient } from "@shopify/storefront-api-client";
import { SHOPIFY_STOREFRONT_API_VERSION } from "@/lib/shopify/constants";
import { requireServerEnv } from "@/lib/utils/env";

type StorefrontClient = ReturnType<typeof createStorefrontApiClient>;

let cachedClient: StorefrontClient | null = null;

function getClient(): StorefrontClient {
  if (cachedClient) return cachedClient;

  const domain = requireServerEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN");
  const privateAccessToken = requireServerEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");

  cachedClient = createStorefrontApiClient({
    storeDomain: domain.startsWith("http") ? domain : `https://${domain}`,
    apiVersion: SHOPIFY_STOREFRONT_API_VERSION,
    privateAccessToken,
    retries: 1,
  });

  return cachedClient;
}

/**
 * Single typed entry point to the Storefront API. Pass the codegen-generated
 * operation type as `TData`. Operation strings concatenate their fragment(s) at
 * the call site so the server always receives a complete GraphQL document.
 *
 * Credentials are read lazily so the app builds without them; ISR caching is
 * handled at the route level (`export const revalidate`).
 */
export async function storefront<TData>(
  operation: string,
  variables?: Record<string, unknown>,
): Promise<TData> {
  const { data, errors } = await getClient().request<TData>(operation, { variables });

  if (errors) {
    throw new Error(
      `Storefront API error: ${errors.message ?? JSON.stringify(errors.graphQLErrors ?? errors)}`,
    );
  }
  if (!data) {
    throw new Error("Storefront API returned no data.");
  }

  return data;
}
