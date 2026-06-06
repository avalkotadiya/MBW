"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { updateProductAction, type AdminFormState } from "@/lib/admin/product-actions";
import type { AdminProduct } from "@/types/admin";

const inputClass =
  "mt-1 w-full rounded-md border border-ink/20 px-3 py-2 text-sm text-ink focus:border-brass focus:outline-none";

export function AdminProductEditForm({
  product,
  productNumericId,
}: {
  product: AdminProduct;
  productNumericId: string;
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(updateProductAction, {});

  return (
    <section>
      <h2 className="font-display text-lg text-ink">Details</h2>
      <form action={action} className="mt-4 space-y-4">
        <input type="hidden" name="id" value={productNumericId} />

        {state.error ? (
          <p className="rounded-md bg-maroon/10 px-3 py-2 text-sm text-maroon">{state.error}</p>
        ) : null}
        {state.success ? (
          <p className="rounded-md bg-cream/60 px-3 py-2 text-sm text-ink-soft">Saved.</p>
        ) : null}

        <div>
          <label htmlFor="title" className="text-sm font-medium text-ink">
            Title
          </label>
          <input id="title" name="title" defaultValue={product.title} required className={inputClass} />
        </div>

        <div>
          <label htmlFor="descriptionHtml" className="text-sm font-medium text-ink">
            Description (HTML)
          </label>
          <textarea
            id="descriptionHtml"
            name="descriptionHtml"
            defaultValue={product.descriptionHtml}
            rows={6}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="vendor" className="text-sm font-medium text-ink">
              Vendor
            </label>
            <input id="vendor" name="vendor" defaultValue={product.vendor} className={inputClass} />
          </div>
          <div>
            <label htmlFor="productType" className="text-sm font-medium text-ink">
              Product type
            </label>
            <input
              id="productType"
              name="productType"
              defaultValue={product.productType}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="status" className="text-sm font-medium text-ink">
              Status
            </label>
            <select id="status" name="status" defaultValue={product.status} className={inputClass}>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
          <div>
            <label htmlFor="tags" className="text-sm font-medium text-ink">
              Tags (comma-separated)
            </label>
            <input
              id="tags"
              name="tags"
              defaultValue={product.tags.join(", ")}
              className={inputClass}
            />
          </div>
        </div>

        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save details"}
        </Button>
      </form>
    </section>
  );
}
