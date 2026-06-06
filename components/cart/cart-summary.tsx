"use client";

import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { buildCartSummary } from "@/lib/offers";
import { formatMoney } from "@/lib/utils/money";

export function CartSummary() {
  const { cart } = useCart();
  if (!cart || cart.lines.length === 0) return null;

  const summary = buildCartSummary(cart.cost.subtotal);
  const currency = cart.cost.subtotal.currencyCode;

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm text-ink">
        <span>Subtotal</span>
        <span>{formatMoney(cart.cost.subtotal)}</span>
      </div>

      {summary.offerLabel ? (
        <div className="flex justify-between text-sm text-maroon">
          <span>{summary.offerLabel}</span>
          <span>−{formatMoney({ amount: String(summary.discount), currencyCode: currency })}</span>
        </div>
      ) : null}

      <div className="flex justify-between border-t border-cream pt-3 text-base font-medium text-ink">
        <span>{summary.offerLabel ? "Prepaid total" : "Total"}</span>
        <span>{formatMoney(summary.payableNow)}</span>
      </div>

      <p className="text-xs text-ink-soft">
        Taxes and the final prepaid discount are confirmed at checkout.
      </p>

      <Button asChild size="lg" className="w-full">
        <a href={cart.checkoutUrl}>Checkout</a>
      </Button>
    </div>
  );
}
