"use client";

import { useCart } from "@/components/cart/cart-provider";
import { CartCoupon } from "@/components/cart/cart-coupon";
import { Button } from "@/components/ui/button";
import { checkoutAction } from "@/lib/cart/actions";
import { computeOffer } from "@/lib/offers";
import { formatMoney } from "@/lib/utils/money";

export function CartSummary({ showCoupon = false }: { showCoupon?: boolean }) {
  const { cart } = useCart();
  if (!cart || cart.lines.length === 0) return null;

  const { subtotal, total } = cart.cost;
  const currency = subtotal.currencyCode;
  // Shopify recomputes the cart cost when discount codes are applied, so this
  // discount is real and matches the hosted checkout.
  const discount = Math.max(0, Number(subtotal.amount) - Number(total.amount));
  const prepaid = computeOffer(Number(total.amount));

  return (
    <div className="space-y-4">
      {showCoupon ? <CartCoupon /> : null}

      <div className="space-y-2">
        <div className="flex justify-between text-sm text-ink">
          <span>Subtotal</span>
          <span>{formatMoney(subtotal)}</span>
        </div>
        {discount > 0 ? (
          <div className="flex justify-between text-sm text-maroon">
            <span>Discount</span>
            <span>−{formatMoney({ amount: String(discount), currencyCode: currency })}</span>
          </div>
        ) : null}
        <div className="flex justify-between border-t border-cream pt-2 text-base font-medium text-ink">
          <span>Total</span>
          <span>{formatMoney(total)}</span>
        </div>
      </div>

      {prepaid.applies ? (
        <p className="rounded-md bg-cream/60 px-3 py-2 text-xs text-ink-soft">
          {prepaid.label} — applied at checkout when you pay online.
        </p>
      ) : null}

      <p className="text-xs text-ink-soft">Taxes and shipping are calculated at checkout.</p>

      <form action={checkoutAction}>
        <Button type="submit" size="lg" className="w-full">
          Checkout
        </Button>
      </form>
    </div>
  );
}
