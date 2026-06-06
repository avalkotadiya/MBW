import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { ProductGrid } from "@/components/product/product-grid";
import { SearchForm } from "@/components/search/search-form";
import { getSearchProvider } from "@/lib/search";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { ProductSummary } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false },
};

// Depends on the `q` search param.
export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  let products: ProductSummary[] = [];
  if (query && isShopifyConfigured()) {
    try {
      products = (await getSearchProvider().search(query)).products;
    } catch (error) {
      console.error("Search failed:", error);
    }
  }

  return (
    <Container className="py-12">
      <h1 className="text-3xl text-ink md:text-4xl">Search</h1>
      <div className="mt-6 max-w-xl">
        <SearchForm initialQuery={query} />
      </div>

      {query ? (
        <>
          <p className="mt-6 text-sm text-ink-soft">
            {products.length} result{products.length === 1 ? "" : "s"} for “{query}”
          </p>
          <div className="mt-6">
            <ProductGrid products={products} />
          </div>
        </>
      ) : null}
    </Container>
  );
}
