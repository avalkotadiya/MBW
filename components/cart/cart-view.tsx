"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { CartLineItem } from "@/components/cart/cart-line-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function CartView() {
  const { cart } = useCart();
  const lines = cart?.lines ?? [];

  return (
    <Container className="py-12">
      <h1 className="text-3xl text-ink md:text-4xl">Your cart</h1>

      {lines.length === 0 ? (
        <div className="mt-8">
          <p className="text-ink-soft">Your cart is empty.</p>
          <Button asChild className="mt-4">
            <Link href="/collections">Continue shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          <div className="divide-y divide-cream lg:col-span-2">
            {lines.map((line) => (
              <CartLineItem key={line.id} line={line} />
            ))}
          </div>
          <aside className="h-fit rounded-card border border-cream bg-ivory-100 p-6">
            <CartSummary showCoupon />
          </aside>
        </div>
      )}
    </Container>
  );
}
