import { cookies } from "next/headers";
import { storefront } from "@/lib/shopify/client";
import { CART_FRAGMENT } from "@/lib/shopify/fragments/cart";
import {
  CART_CREATE,
  CART_DISCOUNT_CODES_UPDATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
} from "@/lib/shopify/mutations/cart";
import { GET_CART } from "@/lib/shopify/queries/cart";
import { mapCart } from "@/lib/shopify/mappers";
import type {
  CartCreateMutation,
  CartDiscountCodesUpdateMutation,
  CartFragment,
  CartLinesAddMutation,
  CartLinesRemoveMutation,
  CartLinesUpdateMutation,
  GetCartQuery,
} from "@/types/storefront.generated";
import type { Cart } from "@/types/cart";

export const CART_COOKIE = "cartId";

export type CartLineInput = { merchandiseId: string; quantity: number };
export type CartLineUpdate = { id: string; quantity: number };

type MutationCartPayload =
  | { cart?: CartFragment | null; userErrors: ReadonlyArray<{ message: string }> }
  | null
  | undefined;

function unwrapCart(payload: MutationCartPayload): Cart {
  if (!payload) throw new Error("Cart mutation returned no payload.");
  if (payload.userErrors.length > 0) {
    throw new Error(payload.userErrors.map((e) => e.message).join("; "));
  }
  if (!payload.cart) throw new Error("Cart mutation returned no cart.");
  return mapCart(payload.cart);
}

export async function getCartById(cartId: string): Promise<Cart | null> {
  const data = await storefront<GetCartQuery>(GET_CART + CART_FRAGMENT, { cartId });
  return data.cart ? mapCart(data.cart) : null;
}

/** Reads the cart-id cookie and fetches the cart, or null if absent/expired. */
export async function getCart(): Promise<Cart | null> {
  const store = await cookies();
  const cartId = store.get(CART_COOKIE)?.value;
  if (!cartId) return null;
  try {
    return await getCartById(cartId);
  } catch {
    return null;
  }
}

export async function createCart(lines: CartLineInput[]): Promise<Cart> {
  const data = await storefront<CartCreateMutation>(CART_CREATE + CART_FRAGMENT, { lines });
  return unwrapCart(data.cartCreate);
}

export async function addCartLines(cartId: string, lines: CartLineInput[]): Promise<Cart> {
  const data = await storefront<CartLinesAddMutation>(CART_LINES_ADD + CART_FRAGMENT, {
    cartId,
    lines,
  });
  return unwrapCart(data.cartLinesAdd);
}

export async function updateCartLines(cartId: string, lines: CartLineUpdate[]): Promise<Cart> {
  const data = await storefront<CartLinesUpdateMutation>(CART_LINES_UPDATE + CART_FRAGMENT, {
    cartId,
    lines,
  });
  return unwrapCart(data.cartLinesUpdate);
}

export async function removeCartLines(cartId: string, lineIds: string[]): Promise<Cart> {
  const data = await storefront<CartLinesRemoveMutation>(CART_LINES_REMOVE + CART_FRAGMENT, {
    cartId,
    lineIds,
  });
  return unwrapCart(data.cartLinesRemove);
}

export async function updateCartDiscountCodes(
  cartId: string,
  discountCodes: string[],
): Promise<Cart> {
  const data = await storefront<CartDiscountCodesUpdateMutation>(
    CART_DISCOUNT_CODES_UPDATE + CART_FRAGMENT,
    { cartId, discountCodes },
  );
  return unwrapCart(data.cartDiscountCodesUpdate);
}
