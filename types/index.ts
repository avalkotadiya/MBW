/**
 * Shared, app-wide types. Generated Shopify Storefront types live in
 * types/storefront.types.d.ts and types/storefront.generated.d.ts (GraphQL
 * codegen); clean domain types live in types/catalog.ts.
 */
export type Nullable<T> = T | null;

export type Maybe<T> = T | null | undefined;

export type BreadcrumbItem = {
  label: string;
  href: string;
};
