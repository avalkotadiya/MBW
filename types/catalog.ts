/** Clean domain types the UI consumes. Shopify's generated types are mapped
 * into these in lib/shopify/mappers.ts, so components never touch raw API shapes. */

export type Money = {
  amount: string;
  currencyCode: string;
};

export type CatalogImage = {
  url: string;
  altText: string;
  width: number | null;
  height: number | null;
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type SelectedOption = {
  name: string;
  value: string;
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice: Money | null;
  image: CatalogImage | null;
};

export type ProductSummary = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: CatalogImage | null;
  price: Money;
  compareAtPrice: Money | null;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  vendor: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  featuredImage: CatalogImage | null;
  images: CatalogImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  price: Money;
  maxPrice: Money;
  compareAtPrice: Money | null;
  seo: { title: string | null; description: string | null };
};

export type CollectionSummary = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: CatalogImage | null;
};

export type Collection = CollectionSummary & {
  descriptionHtml: string;
  seo: { title: string | null; description: string | null };
  products: ProductSummary[];
};
