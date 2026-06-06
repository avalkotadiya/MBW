"use server";

import { cookies } from "next/headers";
import {
  CART_COOKIE,
  addCartLines,
  createCart,
  removeCartLines,
  updateCartLines,
} from "@/lib/shopify/cart";
import type { CartActionResult } from "@/types/cart";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30, // 30 days
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong updating your cart.";
}

export async function addItemAction(variantId: string, quantity = 1): Promise<CartActionResult> {
  try {
    const store = await cookies();
    const cartId = store.get(CART_COOKIE)?.value;
    const lines = [{ merchandiseId: variantId, quantity }];

    if (cartId) {
      try {
        return { cart: await addCartLines(cartId, lines) };
      } catch {
        // The stored cart likely expired — fall through and create a fresh one.
      }
    }

    const cart = await createCart(lines);
    store.set(CART_COOKIE, cart.id, COOKIE_OPTIONS);
    return { cart };
  } catch (error) {
    return { cart: null, error: errorMessage(error) };
  }
}

export async function updateItemAction(
  lineId: string,
  quantity: number,
): Promise<CartActionResult> {
  try {
    const store = await cookies();
    const cartId = store.get(CART_COOKIE)?.value;
    if (!cartId) return { cart: null };

    const cart =
      quantity <= 0
        ? await removeCartLines(cartId, [lineId])
        : await updateCartLines(cartId, [{ id: lineId, quantity }]);
    return { cart };
  } catch (error) {
    return { cart: null, error: errorMessage(error) };
  }
}

export async function removeItemAction(lineId: string): Promise<CartActionResult> {
  try {
    const store = await cookies();
    const cartId = store.get(CART_COOKIE)?.value;
    if (!cartId) return { cart: null };
    return { cart: await removeCartLines(cartId, [lineId]) };
  } catch (error) {
    return { cart: null, error: errorMessage(error) };
  }
}
