import { storefront } from "@/lib/shopify/client";
import { PRODUCT_CARD_FRAGMENT, PRODUCT_DETAIL_FRAGMENT } from "@/lib/shopify/fragments/product";
import {
  GET_ALL_PRODUCT_HANDLES,
  GET_FEATURED_PRODUCTS,
  GET_PRODUCT_BY_HANDLE,
} from "@/lib/shopify/queries/products";
import {
  GET_ALL_COLLECTION_HANDLES,
  GET_COLLECTION_PRODUCTS,
  GET_COLLECTIONS,
} from "@/lib/shopify/queries/collections";
import {
  mapCollection,
  mapCollectionSummary,
  mapProduct,
  mapProductSummary,
} from "@/lib/shopify/mappers";
import type {
  GetAllCollectionHandlesQuery,
  GetAllProductHandlesQuery,
  GetCollectionProductsQuery,
  GetCollectionsQuery,
  GetFeaturedProductsQuery,
  GetProductByHandleQuery,
} from "@/types/storefront.generated";
import type { Collection, CollectionSummary, Product, ProductSummary } from "@/types/catalog";

export type HandleEntry = { handle: string; updatedAt: string };

export async function getProduct(handle: string): Promise<Product | null> {
  const data = await storefront<GetProductByHandleQuery>(
    GET_PRODUCT_BY_HANDLE + PRODUCT_DETAIL_FRAGMENT,
    { handle },
  );
  return data.product ? mapProduct(data.product) : null;
}

export async function getFeaturedProducts(first = 8): Promise<ProductSummary[]> {
  const data = await storefront<GetFeaturedProductsQuery>(
    GET_FEATURED_PRODUCTS + PRODUCT_CARD_FRAGMENT,
    { first },
  );
  return data.products.nodes.map(mapProductSummary);
}

export async function getCollections(first = 50): Promise<CollectionSummary[]> {
  const data = await storefront<GetCollectionsQuery>(GET_COLLECTIONS, { first });
  return data.collections.nodes.map(mapCollectionSummary);
}

export async function getCollection(handle: string, first = 50): Promise<Collection | null> {
  const data = await storefront<GetCollectionProductsQuery>(
    GET_COLLECTION_PRODUCTS + PRODUCT_CARD_FRAGMENT,
    { handle, first },
  );
  return data.collection ? mapCollection(data.collection) : null;
}

export async function getAllProductHandles(first = 250): Promise<HandleEntry[]> {
  const data = await storefront<GetAllProductHandlesQuery>(GET_ALL_PRODUCT_HANDLES, { first });
  return data.products.nodes.map((node) => ({
    handle: node.handle,
    updatedAt: String(node.updatedAt),
  }));
}

export async function getAllCollectionHandles(first = 250): Promise<HandleEntry[]> {
  const data = await storefront<GetAllCollectionHandlesQuery>(GET_ALL_COLLECTION_HANDLES, { first });
  return data.collections.nodes.map((node) => ({
    handle: node.handle,
    updatedAt: String(node.updatedAt),
  }));
}
