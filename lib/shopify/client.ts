import { SHOPIFY_STOREFRONT_API_VERSION } from "@/lib/shopify/constants";
import { requireServerEnv } from "@/lib/utils/env";

type ShopifyFetchParams<TVariables> = {
  query: string;
  variables?: TVariables;
  /** Standard fetch cache mode. Phase 1 layers in `next: { tags, revalidate }` for ISR. */
  cache?: RequestCache;
};

type GraphQLResponse<TData> = {
  data?: TData;
  errors?: { message: string }[];
};

/**
 * The single typed entry point to the Shopify Storefront API. All Storefront
 * access goes through here. Credentials are read lazily (request time) so the
 * app builds and boots without them in Phase 0; Phase 1 adds generated types
 * and co-located GraphQL operations on top of this primitive.
 */
export async function shopifyFetch<TData, TVariables = Record<string, unknown>>({
  query,
  variables,
  cache = "force-cache",
}: ShopifyFetchParams<TVariables>): Promise<TData> {
  const domain = requireServerEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN");
  const token = requireServerEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  const endpoint = `https://${domain}/api/${SHOPIFY_STOREFRONT_API_VERSION}/graphql.json`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    cache,
  });

  if (!response.ok) {
    throw new Error(
      `Shopify Storefront API request failed: ${response.status} ${response.statusText}`,
    );
  }

  const json = (await response.json()) as GraphQLResponse<TData>;

  if (json.errors && json.errors.length > 0) {
    throw new Error(
      `Shopify Storefront API returned errors: ${json.errors.map((e) => e.message).join("; ")}`,
    );
  }

  if (!json.data) {
    throw new Error("Shopify Storefront API returned no data.");
  }

  return json.data;
}
