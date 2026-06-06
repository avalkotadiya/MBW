import type {
  GetCollectionProductsQuery,
  GetCollectionsQuery,
  ProductCardFragment,
  ProductDetailFragment,
} from "@/types/storefront.generated";
import type {
  CatalogImage,
  Collection,
  CollectionSummary,
  Money,
  Product,
  ProductSummary,
  ProductVariant,
} from "@/types/catalog";

// Shopify custom scalars (Decimal, URL, HTML, DateTime) are typed as `unknown`
// by codegen, so coerce them at the boundary.
type MoneyShape = { amount: unknown; currencyCode: string };
type ImageShape = {
  url: unknown;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
} | null | undefined;

function mapMoney(money: MoneyShape): Money {
  return { amount: String(money.amount), currencyCode: money.currencyCode };
}

function mapImage(image: ImageShape): CatalogImage | null {
  if (!image) return null;
  return {
    url: String(image.url),
    altText: image.altText ?? "",
    width: image.width ?? null,
    height: image.height ?? null,
  };
}

function isOnSale(price: Money, compareAt: Money): boolean {
  return Number(compareAt.amount) > Number(price.amount);
}

export function mapProductSummary(node: ProductCardFragment): ProductSummary {
  const price = mapMoney(node.priceRange.minVariantPrice);
  const compareAt = mapMoney(node.compareAtPriceRange.minVariantPrice);
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    availableForSale: node.availableForSale,
    featuredImage: mapImage(node.featuredImage),
    price,
    compareAtPrice: isOnSale(price, compareAt) ? compareAt : null,
  };
}

type VariantNode = ProductDetailFragment["variants"]["nodes"][number];

function mapVariant(variant: VariantNode): ProductVariant {
  const price = mapMoney(variant.price);
  const compareAt = variant.compareAtPrice ? mapMoney(variant.compareAtPrice) : null;
  return {
    id: variant.id,
    title: variant.title,
    availableForSale: variant.availableForSale,
    selectedOptions: variant.selectedOptions.map((o) => ({ name: o.name, value: o.value })),
    price,
    compareAtPrice: compareAt && isOnSale(price, compareAt) ? compareAt : null,
    image: mapImage(variant.image),
  };
}

export function mapProduct(node: ProductDetailFragment): Product {
  const price = mapMoney(node.priceRange.minVariantPrice);
  const maxPrice = mapMoney(node.priceRange.maxVariantPrice);
  const compareAt = mapMoney(node.compareAtPriceRange.minVariantPrice);

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    descriptionHtml: String(node.descriptionHtml),
    vendor: node.vendor,
    productType: node.productType,
    tags: node.tags,
    availableForSale: node.availableForSale,
    featuredImage: mapImage(node.featuredImage),
    images: node.images.nodes
      .map(mapImage)
      .filter((image): image is CatalogImage => image !== null),
    options: node.options.map((o) => ({ name: o.name, values: o.values })),
    variants: node.variants.nodes.map(mapVariant),
    price,
    maxPrice,
    compareAtPrice: isOnSale(price, compareAt) ? compareAt : null,
    seo: { title: node.seo.title ?? null, description: node.seo.description ?? null },
  };
}

type CollectionListNode = GetCollectionsQuery["collections"]["nodes"][number];

export function mapCollectionSummary(node: CollectionListNode): CollectionSummary {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    image: mapImage(node.image),
  };
}

type CollectionDetailNode = NonNullable<GetCollectionProductsQuery["collection"]>;

export function mapCollection(node: CollectionDetailNode): Collection {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    descriptionHtml: String(node.descriptionHtml),
    image: mapImage(node.image),
    seo: { title: node.seo.title ?? null, description: node.seo.description ?? null },
    products: node.products.nodes.map(mapProductSummary),
  };
}
