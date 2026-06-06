"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { updateVariantPriceAction, type AdminFormState } from "@/lib/admin/product-actions";
import type { AdminProduct, AdminVariant } from "@/types/admin";

export function AdminVariantPrice({
  product,
  productNumericId,
}: {
  product: AdminProduct;
  productNumericId: string;
}) {
  return (
    <section>
      <h2 className="font-display text-lg text-ink">Pricing &amp; inventory</h2>
      <div className="mt-4 space-y-3">
        {product.variants.map((variant) => (
          <VariantPriceRow key={variant.id} variant={variant} productNumericId={productNumericId} />
        ))}
      </div>
    </section>
  );
}

function VariantPriceRow({
  variant,
  productNumericId,
}: {
  variant: AdminVariant;
  productNumericId: string;
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    updateVariantPriceAction,
    {},
  );
  const label =
    variant.title && variant.title !== "Default Title" ? variant.title : "Default variant";

  return (
    <form action={action} className="flex flex-wrap items-end gap-3 rounded-card border border-cream p-3">
      <input type="hidden" name="productId" value={productNumericId} />
      <input type="hidden" name="variantId" value={variant.id} />

      <div className="min-w-36">
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-xs text-ink-soft">
          Stock: {variant.inventoryQuantity ?? "—"}
          {variant.sku ? ` · ${variant.sku}` : ""}
        </p>
      </div>

      <div>
        <label htmlFor={`price-${variant.id}`} className="sr-only">
          Price
        </label>
        <input
          id={`price-${variant.id}`}
          name="price"
          defaultValue={variant.price}
          inputMode="decimal"
          className="w-32 rounded-md border border-ink/20 px-3 py-2 text-sm text-ink focus:border-brass focus:outline-none"
        />
      </div>

      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "…" : "Save"}
      </Button>

      {state.error ? <span className="text-xs text-maroon">{state.error}</span> : null}
      {state.success ? <span className="text-xs text-ink-soft">Saved</span> : null}
    </form>
  );
}
