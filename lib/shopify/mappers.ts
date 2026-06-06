import type {
  ArticleCardFragment,
  ArticleDetailFragment,
  CartFragment,
  CustomerDetailFragment,
  GetCollectionProductsQuery,
  GetCollectionsQuery,
  ProductCardFragment,
  ProductDetailFragment,
} from "@/types/storefront.generated";
import type { Customer } from "@/types/customer";
import type { Article, ArticleSummary } from "@/types/blog";
import type {
  CatalogImage,
  Collection,
  CollectionSummary,
  Money,
  Product,
  ProductSummary,
  ProductVariant,
} from "@/types/catalog";
import type { Cart, CartLine } from "@/types/cart";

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

type CartLineNode = CartFragment["lines"]["nodes"][number];

function mapCartLine(line: CartLineNode): CartLine {
  const merchandise = line.merchandise;
  return {
    id: line.id,
    quantity: line.quantity,
    lineTotal: mapMoney(line.cost.totalAmount),
    merchandise: {
      variantId: merchandise.id,
      variantTitle: merchandise.title,
      availableForSale: merchandise.availableForSale,
      selectedOptions: merchandise.selectedOptions.map((o) => ({ name: o.name, value: o.value })),
      unitPrice: mapMoney(merchandise.price),
      image: mapImage(merchandise.image) ?? mapImage(merchandise.product.featuredImage),
      productHandle: merchandise.product.handle,
      productTitle: merchandise.product.title,
    },
  };
}

export function mapCart(cart: CartFragment): Cart {
  return {
    id: cart.id,
    checkoutUrl: String(cart.checkoutUrl),
    totalQuantity: cart.totalQuantity,
    cost: {
      subtotal: mapMoney(cart.cost.subtotalAmount),
      total: mapMoney(cart.cost.totalAmount),
      totalTax: cart.cost.totalTaxAmount ? mapMoney(cart.cost.totalTaxAmount) : null,
    },
    lines: cart.lines.nodes.map(mapCartLine),
    discountCodes: cart.discountCodes.map((d) => ({ code: d.code, applicable: d.applicable })),
  };
}

export function mapCustomer(node: CustomerDetailFragment): Customer {
  return {
    id: node.id,
    firstName: node.firstName ?? null,
    lastName: node.lastName ?? null,
    email: node.email ?? null,
    phone: node.phone ?? null,
    orders: node.orders.nodes.map((order) => ({
      id: order.id,
      name: order.name,
      processedAt: String(order.processedAt),
      financialStatus: order.financialStatus ? String(order.financialStatus) : null,
      fulfillmentStatus: String(order.fulfillmentStatus),
      total: { amount: String(order.totalPrice.amount), currencyCode: order.totalPrice.currencyCode },
    })),
  };
}

export function mapArticleSummary(node: ArticleCardFragment): ArticleSummary {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    excerpt: node.excerpt ?? "",
    publishedAt: String(node.publishedAt),
    image: mapImage(node.image),
    author: node.authorV2?.name ?? null,
  };
}

export function mapArticle(node: ArticleDetailFragment): Article {
  return {
    ...mapArticleSummary(node),
    contentHtml: String(node.contentHtml),
    seo: { title: node.seo?.title ?? null, description: node.seo?.description ?? null },
  };
}
