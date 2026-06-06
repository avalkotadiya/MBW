import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { ProductGallery } from "@/components/product/product-gallery";
import { VariantSelector } from "@/components/product/variant-selector";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { JsonLd } from "@/components/seo/json-ld";
import { getAllProductHandles, getProduct } from "@/lib/shopify";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/jsonld";
import { ReviewsSection } from "@/components/reviews/reviews-section";
import { aggregateReviews, getProductReviews } from "@/lib/reviews/shopify";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { BreadcrumbItem } from "@/types";
import type { Review } from "@/types/review";

export const revalidate = 3600;

type Params = { params: Promise<{ handle: string }> };

export async function generateStaticParams() {
  if (!isShopifyConfigured()) return [];
  try {
    const handles = await getAllProductHandles();
    return handles.map((entry) => ({ handle: entry.handle }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle).catch(() => null);
  if (!product) return {};
  return buildMetadata({
    title: product.seo.title ?? product.title,
    description: product.seo.description ?? product.description,
    path: `/products/${product.handle}`,
    image: product.featuredImage?.url,
  });
}

export default async function ProductPage({ params }: Params) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  let reviews: Review[] = [];
  if (isShopifyConfigured()) {
    reviews = await getProductReviews(product.id).catch(() => []);
  }
  const aggregate = aggregateReviews(reviews);

  const galleryImages =
    product.images.length > 0
      ? product.images
      : product.featuredImage
        ? [product.featuredImage]
        : [];

  const crumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/collections" },
    { label: product.title, href: `/products/${product.handle}` },
  ];

  return (
    <Container className="py-10">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={productJsonLd(product, aggregate)} />

      <Breadcrumbs items={crumbs} />

      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        <ProductGallery images={galleryImages} title={product.title} />

        <div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl text-ink md:text-4xl">{product.title}</h1>
            <WishlistButton
              item={{
                handle: product.handle,
                title: product.title,
                imageUrl: product.featuredImage?.url ?? null,
                price: product.price,
                availableForSale: product.availableForSale,
              }}
              className="mt-1 shrink-0 border border-cream"
            />
          </div>
          {product.vendor ? <p className="mt-2 text-sm text-ink-soft">{product.vendor}</p> : null}

          <div className="mt-6">
            <VariantSelector product={product} />
          </div>

          {product.descriptionHtml ? (
            // Product descriptions are merchant-authored content from Shopify Admin.
            <div
              className="mt-10 space-y-4 text-ink-soft [&_a]:text-maroon [&_a]:underline [&_li]:ml-1 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
            />
          ) : null}
        </div>
      </div>

      <ReviewsSection productId={product.id} reviews={reviews} />
    </Container>
  );
}
