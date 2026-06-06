import type { ProductSummary } from "@/types/catalog";

export type SearchResults = {
  query: string;
  products: ProductSummary[];
};

/** Search abstraction so Algolia/Meilisearch can replace Shopify search later
 * without touching the UI. */
export interface SearchProvider {
  search(query: string, limit?: number): Promise<SearchResults>;
}
