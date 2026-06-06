export type AdminProductStatus = "ACTIVE" | "ARCHIVED" | "DRAFT";

export type AdminProductRow = {
  id: string;
  title: string;
  handle: string;
  status: AdminProductStatus;
  totalInventory: number;
  featuredImageUrl: string | null;
  price: string | null;
  currencyCode: string | null;
};

export type AdminProductList = {
  products: AdminProductRow[];
  hasNextPage: boolean;
  endCursor: string | null;
};

export type AdminVariant = {
  id: string;
  title: string;
  sku: string | null;
  price: string;
  inventoryQuantity: number | null;
};

export type AdminMedia = {
  id: string;
  url: string;
  altText: string | null;
};

export type AdminProduct = {
  id: string;
  title: string;
  handle: string;
  descriptionHtml: string;
  status: AdminProductStatus;
  vendor: string;
  productType: string;
  tags: string[];
  media: AdminMedia[];
  variants: AdminVariant[];
};

export type AdminStats = {
  total: number;
  active: number;
  draft: number;
};

export type AdminProductInput = {
  id?: string;
  title?: string;
  descriptionHtml?: string;
  vendor?: string;
  productType?: string;
  status?: AdminProductStatus;
  tags?: string[];
};
