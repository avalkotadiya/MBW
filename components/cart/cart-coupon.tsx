"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";

export function CartCoupon() {
  const { cart, applyDiscount, removeDiscount, isPending } = useCart();
  const [code, setCode] = useState("");
  const applied = cart?.discountCodes ?? [];

  return (
    <div className="space-y-2">
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = code.trim();
          if (value) {
            void applyDiscount(value);
            setCode("");
          }
        }}
      >
        <label htmlFor="discount-code" className="sr-only">
          Discount code
        </label>
        <input
          id="discount-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Discount code"
          className="w-full rounded-full border border-ink/20 px-4 py-2 text-sm text-ink focus:border-brass focus:outline-none"
        />
        <Button type="submit" variant="outline" disabled={isPending}>
          Apply
        </Button>
      </form>

      {applied.length > 0 ? (
        <ul className="space-y-1 text-sm">
          {applied.map((discount) => (
            <li key={discount.code} className="flex items-center justify-between">
              <span className={discount.applicable ? "text-ink" : "text-ink-soft line-through"}>
                {discount.code}
                {discount.applicable ? "" : " (not valid)"}
              </span>
              <button
                type="button"
                onClick={() => void removeDiscount(discount.code)}
                disabled={isPending}
                className="text-ink-soft hover:text-maroon disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
