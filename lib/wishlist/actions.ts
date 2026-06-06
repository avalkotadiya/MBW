"use server";

import { getCurrentCustomer } from "@/lib/auth/session";
import { adminFetch } from "@/lib/shopify/admin";
import type { WishlistItem } from "@/types/wishlist";

const NAMESPACE = "mbw";
const KEY = "wishlist";

const READ_WISHLIST = `
  query CustomerWishlist($id: ID!, $namespace: String!, $key: String!) {
    customer(id: $id) {
      metafield(namespace: $namespace, key: $key) {
        value
      }
    }
  }
`;

const SET_WISHLIST = `
  mutation SetCustomerWishlist($metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: $metafields) {
      metafields {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

type ReadResult = { customer?: { metafield?: { value: string } | null } | null };

/** Returns the logged-in customer's saved wishlist, or null for guests. */
export async function getServerWishlistAction(): Promise<{ items: WishlistItem[] | null }> {
  const customer = await getCurrentCustomer();
  if (!customer) return { items: null };

  try {
    const data = await adminFetch<ReadResult>(READ_WISHLIST, {
      id: customer.id,
      namespace: NAMESPACE,
      key: KEY,
    });
    const value = data.customer?.metafield?.value;
    if (!value) return { items: [] };
    const parsed = JSON.parse(value) as unknown;
    return { items: Array.isArray(parsed) ? (parsed as WishlistItem[]) : [] };
  } catch {
    return { items: [] };
  }
}

/** Persists the wishlist to the customer metafield (no-op for guests). */
export async function setServerWishlistAction(items: WishlistItem[]): Promise<void> {
  const customer = await getCurrentCustomer();
  if (!customer) return;

  try {
    await adminFetch(SET_WISHLIST, {
      metafields: [
        {
          ownerId: customer.id,
          namespace: NAMESPACE,
          key: KEY,
          type: "json",
          value: JSON.stringify(items),
        },
      ],
    });
  } catch {
    // Best-effort; the client keeps a localStorage copy regardless.
  }
}
