import { storefront } from "@/lib/shopify/client";
import { PRODUCT_CARD_FRAGMENT } from "@/lib/shopify/fragments/product";
import { SEARCH_PRODUCTS } from "@/lib/shopify/queries/search";
import { mapProductSummary } from "@/lib/shopify/mappers";
import type { SearchProvider, SearchResults } from "@/lib/search/types";
import type { SearchProductsQuery } from "@/types/storefront.generated";

export class ShopifySearchProvider implements SearchProvider {
  async search(query: string, limit = 24): Promise<SearchResults> {
    const trimmed = query.trim();
    if (!trimmed) return { query: trimmed, products: [] };

    const data = await storefront<SearchProductsQuery>(SEARCH_PRODUCTS + PRODUCT_CARD_FRAGMENT, {
      query: trimmed,
      first: limit,
    });

    return { query: trimmed, products: data.products.nodes.map(mapProductSummary) };
  }
}
