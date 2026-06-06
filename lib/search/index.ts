import { ShopifySearchProvider } from "@/lib/search/shopify";
import type { SearchProvider } from "@/lib/search/types";

/** Returns the active search provider. Swap the implementation here to migrate
 * to Algolia/Meilisearch without changing callers. */
export function getSearchProvider(): SearchProvider {
  return new ShopifySearchProvider();
}

export type { SearchProvider, SearchResults } from "@/lib/search/types";
