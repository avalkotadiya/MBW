"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { CartLineItem } from "@/components/cart/cart-line-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { Button } from "@/components/ui/button";

export function MiniCart() {
  const { cart, isOpen, closeCart } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const lines = cart?.lines ?? [];

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 bg-ink/40" onClick={closeCart} aria-hidden="true" />
      <div className="absolute right-0 top-0 flex h-full w-96 max-w-[90%] flex-col bg-ivory shadow-xl">
        <div className="flex items-center justify-between border-b border-cream p-4">
          <h2 className="font-display text-lg text-ink">Your cart</h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink hover:bg-cream/60"
          >
            ✕
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-ink-soft">Your cart is empty.</p>
            <Button asChild variant="outline">
              <Link href="/collections" onClick={closeCart}>
                Continue shopping
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-cream overflow-y-auto px-4">
              {lines.map((line) => (
                <CartLineItem key={line.id} line={line} onNavigate={closeCart} />
              ))}
            </div>
            <div className="space-y-4 border-t border-cream p-4">
              <CartSummary />
              <Link
                href="/cart"
                onClick={closeCart}
                className="block text-center text-sm text-maroon hover:underline"
              >
                View full cart
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
