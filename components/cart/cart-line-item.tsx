"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { formatMoney } from "@/lib/utils/money";
import type { CartLine } from "@/types/cart";

export function CartLineItem({ line, onNavigate }: { line: CartLine; onNavigate?: () => void }) {
  const { updateItem, removeItem, isPending } = useCart();
  const { merchandise } = line;
  const hasVariant =
    merchandise.variantTitle && merchandise.variantTitle !== "Default Title";

  return (
    <div className="flex gap-3 py-4">
      <Link
        href={`/products/${merchandise.productHandle}`}
        onClick={onNavigate}
        className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-cream"
      >
        {merchandise.image ? (
          <Image
            src={merchandise.image.url}
            alt={merchandise.image.altText || merchandise.productTitle}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${merchandise.productHandle}`}
            onClick={onNavigate}
            className="text-sm font-medium text-ink hover:text-maroon"
          >
            {merchandise.productTitle}
          </Link>
          <button
            type="button"
            aria-label="Remove item"
            disabled={isPending}
            onClick={() => removeItem(line.id)}
            className="text-ink-soft hover:text-maroon disabled:opacity-50"
          >
            ✕
          </button>
        </div>
        {hasVariant ? <p className="text-xs text-ink-soft">{merchandise.variantTitle}</p> : null}

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="inline-flex items-center rounded-full border border-ink/15">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={isPending}
              onClick={() => updateItem(line.id, line.quantity - 1)}
              className="flex h-8 w-8 items-center justify-center text-ink disabled:opacity-50"
            >
              −
            </button>
            <span className="w-8 text-center text-sm tabular-nums">{line.quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={isPending}
              onClick={() => updateItem(line.id, line.quantity + 1)}
              className="flex h-8 w-8 items-center justify-center text-ink disabled:opacity-50"
            >
              +
            </button>
          </div>
          <span className="text-sm font-medium text-ink">{formatMoney(line.lineTotal)}</span>
        </div>
      </div>
    </div>
  );
}
