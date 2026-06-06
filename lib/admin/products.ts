import { adminFetch } from "@/lib/shopify/admin";
import type {
  AdminProduct,
  AdminProductInput,
  AdminProductList,
  AdminProductRow,
  AdminProductStatus,
  AdminStats,
} from "@/types/admin";

export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_ADMIN_API_ACCESS_TOKEN,
  );
}

/** "gid://shopify/Product/123" → "123" (for clean admin URLs). */
export function productGidToId(gid: string): string {
  return gid.split("/").pop() ?? gid;
}

/** "123" → "gid://shopify/Product/123" (pass-through if already a gid). */
export function idToProductGid(id: string): string {
  return id.startsWith("gid://") ? id : `gid://shopify/Product/${id}`;
}

type UserError = { field?: string[] | null; message: string };

function firstError(errors: UserError[] | undefined): string | undefined {
  return errors && errors.length > 0 ? errors[0]?.message : undefined;
}

// ── Queries ──────────────────────────────────────────────────────────────────

const PRODUCTS_QUERY = `
  query AdminProducts($first: Int!, $after: String, $query: String) {
    products(first: $first, after: $after, query: $query, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        id
        title
        handle
        status
        totalInventory
        featuredImage { url }
        priceRangeV2 { minVariantPrice { amount currencyCode } }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

type ProductsResult = {
  products: {
    nodes: Array<{
      id: string;
      title: string;
      handle: string;
      status: AdminProductStatus;
      totalInventory: number | null;
      featuredImage: { url: string } | null;
      priceRangeV2: { minVariantPrice: { amount: string; currencyCode: string } };
    }>;
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
};

export async function listAdminProducts(params: {
  first?: number;
  after?: string | null;
  query?: string | null;
}): Promise<AdminProductList> {
  const data = await adminFetch<ProductsResult>(PRODUCTS_QUERY, {
    first: params.first ?? 20,
    after: params.after ?? null,
    query: params.query || null,
  });

  const products: AdminProductRow[] = data.products.nodes.map((node) => ({
    id: node.id,
    title: node.title,
    handle: node.handle,
    status: node.status,
    totalInventory: node.totalInventory ?? 0,
    featuredImageUrl: node.featuredImage?.url ?? null,
    price: node.priceRangeV2.minVariantPrice.amount,
    currencyCode: node.priceRangeV2.minVariantPrice.currencyCode,
  }));

  return {
    products,
    hasNextPage: data.products.pageInfo.hasNextPage,
    endCursor: data.products.pageInfo.endCursor,
  };
}

const PRODUCT_QUERY = `
  query AdminProduct($id: ID!) {
    product(id: $id) {
      id
      title
      handle
      descriptionHtml
      status
      vendor
      productType
      tags
      media(first: 20) {
        nodes {
          id
          ... on MediaImage { image { url altText } }
        }
      }
      variants(first: 50) {
        nodes { id title sku price inventoryQuantity }
      }
    }
  }
`;

type ProductResult = {
  product: {
    id: string;
    title: string;
    handle: string;
    descriptionHtml: string;
    status: AdminProductStatus;
    vendor: string;
    productType: string;
    tags: string[];
    media: { nodes: Array<{ id: string; image?: { url: string; altText: string | null } | null }> };
    variants: {
      nodes: Array<{
        id: string;
        title: string;
        sku: string | null;
        price: string;
        inventoryQuantity: number | null;
      }>;
    };
  } | null;
};

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const data = await adminFetch<ProductResult>(PRODUCT_QUERY, { id });
  const node = data.product;
  if (!node) return null;

  return {
    id: node.id,
    title: node.title,
    handle: node.handle,
    descriptionHtml: node.descriptionHtml,
    status: node.status,
    vendor: node.vendor,
    productType: node.productType,
    tags: node.tags,
    media: node.media.nodes
      .filter((media): media is { id: string; image: { url: string; altText: string | null } } =>
        Boolean(media.image),
      )
      .map((media) => ({ id: media.id, url: media.image.url, altText: media.image.altText })),
    variants: node.variants.nodes.map((variant) => ({
      id: variant.id,
      title: variant.title,
      sku: variant.sku,
      price: variant.price,
      inventoryQuantity: variant.inventoryQuantity,
    })),
  };
}

const STATS_QUERY = `
  query AdminStats {
    all: productsCount { count }
    active: productsCount(query: "status:active") { count }
    draft: productsCount(query: "status:draft") { count }
  }
`;

type StatsResult = {
  all: { count: number };
  active: { count: number };
  draft: { count: number };
};

export async function getAdminStats(): Promise<AdminStats> {
  const data = await adminFetch<StatsResult>(STATS_QUERY);
  return { total: data.all.count, active: data.active.count, draft: data.draft.count };
}

// ── Mutations ────────────────────────────────────────────────────────────────

const PRODUCT_CREATE = `
  mutation AdminProductCreate($input: ProductInput!) {
    productCreate(input: $input) {
      product { id }
      userErrors { field message }
    }
  }
`;

const PRODUCT_UPDATE = `
  mutation AdminProductUpdate($input: ProductInput!) {
    productUpdate(input: $input) {
      product { id }
      userErrors { field message }
    }
  }
`;

const VARIANT_BULK_UPDATE = `
  mutation AdminVariantUpdate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
    productVariantsBulkUpdate(productId: $productId, variants: $variants) {
      userErrors { field message }
    }
  }
`;

const MEDIA_CREATE = `
  mutation AdminMediaCreate($productId: ID!, $media: [CreateMediaInput!]!) {
    productCreateMedia(productId: $productId, media: $media) {
      mediaUserErrors { field message }
    }
  }
`;

const MEDIA_DELETE = `
  mutation AdminMediaDelete($productId: ID!, $mediaIds: [ID!]!) {
    productDeleteMedia(productId: $productId, mediaIds: $mediaIds) {
      deletedMediaIds
      mediaUserErrors { field message }
    }
  }
`;

function toProductInput(input: AdminProductInput): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (input.id) out.id = input.id;
  if (input.title !== undefined) out.title = input.title;
  if (input.descriptionHtml !== undefined) out.descriptionHtml = input.descriptionHtml;
  if (input.vendor !== undefined) out.vendor = input.vendor;
  if (input.productType !== undefined) out.productType = input.productType;
  if (input.status !== undefined) out.status = input.status;
  if (input.tags !== undefined) out.tags = input.tags;
  return out;
}

export async function createAdminProduct(
  input: AdminProductInput,
): Promise<{ id?: string; error?: string }> {
  const data = await adminFetch<{
    productCreate: { product: { id: string } | null; userErrors: UserError[] };
  }>(PRODUCT_CREATE, { input: toProductInput(input) });
  const error = firstError(data.productCreate.userErrors);
  if (error) return { error };
  return { id: data.productCreate.product?.id };
}

export async function updateAdminProduct(input: AdminProductInput): Promise<{ error?: string }> {
  const data = await adminFetch<{ productUpdate: { userErrors: UserError[] } }>(PRODUCT_UPDATE, {
    input: toProductInput(input),
  });
  return { error: firstError(data.productUpdate.userErrors) };
}

export async function updateAdminVariantPrice(
  productId: string,
  variantId: string,
  price: string,
): Promise<{ error?: string }> {
  const data = await adminFetch<{ productVariantsBulkUpdate: { userErrors: UserError[] } }>(
    VARIANT_BULK_UPDATE,
    { productId, variants: [{ id: variantId, price }] },
  );
  return { error: firstError(data.productVariantsBulkUpdate.userErrors) };
}

export async function addAdminProductImage(
  productId: string,
  src: string,
  altText?: string,
): Promise<{ error?: string }> {
  const data = await adminFetch<{ productCreateMedia: { mediaUserErrors: UserError[] } }>(
    MEDIA_CREATE,
    {
      productId,
      media: [{ originalSource: src, alt: altText ?? "", mediaContentType: "IMAGE" }],
    },
  );
  return { error: firstError(data.productCreateMedia.mediaUserErrors) };
}

export async function deleteAdminProductMedia(
  productId: string,
  mediaId: string,
): Promise<{ error?: string }> {
  const data = await adminFetch<{ productDeleteMedia: { mediaUserErrors: UserError[] } }>(
    MEDIA_DELETE,
    { productId, mediaIds: [mediaId] },
  );
  return { error: firstError(data.productDeleteMedia.mediaUserErrors) };
}
