"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { useCart } from "@/components/cart/cart-provider";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";
import { whatsappInquiryLink } from "@/lib/whatsapp";
import type { Product, ProductVariant } from "@/types/catalog";

function findVariant(
  variants: ProductVariant[],
  selected: Record<string, string>,
): ProductVariant | undefined {
  return variants.find((variant) =>
    variant.selectedOptions.every((option) => selected[option.name] === option.value),
  );
}

// Hide Shopify's synthetic single-option default ("Title: Default Title").
function isRealOption(option: { name: string; values: string[] }): boolean {
  return !(option.values.length === 1 && option.values[0] === "Default Title");
}

export function VariantSelector({ product }: { product: Product }) {
  const { addItem, isPending } = useCart();
  const firstVariant = product.variants[0];

  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    firstVariant?.selectedOptions.forEach((option) => {
      initial[option.name] = option.value;
    });
    return initial;
  });

  const activeVariant = useMemo(
    () => findVariant(product.variants, selected) ?? firstVariant,
    [product.variants, selected, firstVariant],
  );

  const price = activeVariant?.price ?? product.price;
  const compareAt = activeVariant?.compareAtPrice ?? product.compareAtPrice;
  const available = activeVariant?.availableForSale ?? product.availableForSale;

  const waLink = whatsappInquiryLink({
    productTitle: product.title,
    productUrl: `${siteConfig.url}/products/${product.handle}`,
    variantTitle: activeVariant?.title,
  });

  return (
    <div className="space-y-6">
      <Price className="text-xl" price={price} compareAt={compareAt} />

      {product.options.filter(isRealOption).map((option) => (
        <div key={option.name}>
          <p className="mb-2 text-sm font-medium text-ink">{option.name}</p>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const isSelected = selected[option.name] === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSelected((current) => ({ ...current, [option.name]: value }))}
                  aria-pressed={isSelected ? "true" : "false"}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    isSelected
                      ? "border-maroon bg-maroon text-ivory"
                      : "border-ink/20 text-ink hover:border-ink/40",
                  )}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="space-y-3">
        <Button
          type="button"
          size="lg"
          disabled={!available || isPending}
          onClick={() => {
            if (activeVariant) void addItem(activeVariant.id, 1);
          }}
          className="w-full sm:w-auto"
        >
          {available ? (isPending ? "Adding…" : "Add to cart") : "Sold out"}
        </Button>

        {waLink ? (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-medium text-maroon hover:underline"
          >
            Inquire on WhatsApp
          </a>
        ) : null}
      </div>
    </div>
  );
}
