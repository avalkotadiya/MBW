import { siteConfig } from "@/lib/config/site";
import type { BreadcrumbItem } from "@/types";
import type { Collection, Product } from "@/types/catalog";
import type { Festival } from "@/types/festival";
import type { Article } from "@/types/blog";

/** Organization schema for the site-wide JSON-LD in the root layout. */
export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    description: siteConfig.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jamnagar",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    sameAs: [siteConfig.social.instagram].filter(Boolean),
  };
}

/** Product schema with AggregateOffer covering the variant price range, plus an
 * optional AggregateRating when reviews exist. */
export function productJsonLd(
  product: Product,
  aggregate?: { count: number; average: number } | null,
): Record<string, unknown> {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((image) => image.url),
    sku: product.variants[0]?.id,
    brand: { "@type": "Brand", name: product.vendor || siteConfig.name },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: product.price.currencyCode,
      lowPrice: product.price.amount,
      highPrice: product.maxPrice.amount,
      availability: product.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${siteConfig.url}/products/${product.handle}`,
    },
  };

  if (aggregate && aggregate.count > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: aggregate.average,
      reviewCount: aggregate.count,
    };
  }

  return data;
}

export function collectionJsonLd(collection: Collection): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.title,
    description: collection.description,
    url: `${siteConfig.url}/collections/${collection.handle}`,
  };
}

export function festivalJsonLd(festival: Festival): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: festival.seoTitle ?? `${festival.name} Collection`,
    description: festival.seoDescription ?? festival.intro,
    url: `${siteConfig.url}/festivals/${festival.handle}`,
  };
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${siteConfig.url}${item.href}`,
    })),
  };
}

export function articleJsonLd(article: Article): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: article.image ? [article.image.url] : undefined,
    datePublished: article.publishedAt,
    author: article.author
      ? { "@type": "Person", name: article.author }
      : { "@type": "Organization", name: siteConfig.name },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/logo.png` },
    },
    mainEntityOfPage: `${siteConfig.url}/blog/${article.handle}`,
  };
}
