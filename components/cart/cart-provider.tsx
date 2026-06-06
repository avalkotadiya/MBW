"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  addItemAction,
  removeItemAction,
  updateDiscountCodesAction,
  updateItemAction,
} from "@/lib/cart/actions";
import type { Cart, CartActionResult } from "@/types/cart";

type CartContextValue = {
  cart: Cart | null;
  isOpen: boolean;
  isPending: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateItem: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  applyDiscount: (code: string) => Promise<void>;
  removeDiscount: (code: string) => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState(0);

  // Hydrate the cart client-side so catalog pages stay statically rendered.
  useEffect(() => {
    let active = true;
    fetch("/api/cart")
      .then((res) => res.json() as Promise<{ cart: Cart | null }>)
      .then((data) => {
        if (active) setCart(data.cart ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function run(action: () => Promise<CartActionResult>) {
    setPending((count) => count + 1);
    try {
      const result = await action();
      if (result.error) console.error("Cart error:", result.error);
      if (result.cart) setCart(result.cart);
    } finally {
      setPending((count) => count - 1);
    }
  }

  const appliedCodes = () => (cart?.discountCodes ?? []).map((discount) => discount.code);

  const value: CartContextValue = {
    cart,
    isOpen,
    isPending: pending > 0,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem: async (variantId, quantity = 1) => {
      await run(() => addItemAction(variantId, quantity));
      setIsOpen(true);
    },
    updateItem: async (lineId, quantity) => {
      await run(() => updateItemAction(lineId, quantity));
    },
    removeItem: async (lineId) => {
      await run(() => removeItemAction(lineId));
    },
    applyDiscount: async (code) => {
      const next = Array.from(new Set([...appliedCodes(), code]));
      await run(() => updateDiscountCodesAction(next));
    },
    removeDiscount: async (code) => {
      const next = appliedCodes().filter((existing) => existing !== code);
      await run(() => updateDiscountCodesAction(next));
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
