import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionHeading } from "@/components/sections/section-heading";
import { getFeaturedProducts } from "@/lib/shopify";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { ProductSummary } from "@/types/catalog";

/**
 * Async Server Component. Degrades gracefully (renders nothing) if the store is
 * not yet connected or the API call fails, so the home page always builds.
 */
export async function FeaturedProducts() {
  if (!isShopifyConfigured()) return null;

  let products: ProductSummary[] = [];
  try {
    products = await getFeaturedProducts(8);
  } catch (error) {
    console.error("Failed to load featured products:", error);
    return null;
  }

  if (products.length === 0) return null;

  return (
    <section className="bg-ivory">
      <Container className="py-16 md:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <SectionHeading title="Featured pieces" subtitle="Handpicked from the workshop" />
          <Link
            href="/collections"
            className="shrink-0 text-sm font-medium text-maroon hover:underline"
          >
            View all
          </Link>
        </div>
        <ProductGrid products={products} />
      </Container>
    </section>
  );
}
