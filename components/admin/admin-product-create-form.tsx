"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { createProductAction, type AdminFormState } from "@/lib/admin/product-actions";

const inputClass =
  "mt-1 w-full rounded-md border border-ink/20 px-3 py-2 text-sm text-ink focus:border-brass focus:outline-none";

export function AdminProductCreateForm() {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(createProductAction, {});

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <p className="rounded-md bg-maroon/10 px-3 py-2 text-sm text-maroon">{state.error}</p>
      ) : null}

      <div>
        <label htmlFor="title" className="text-sm font-medium text-ink">
          Title
        </label>
        <input id="title" name="title" required className={inputClass} />
      </div>

      <div>
        <label htmlFor="descriptionHtml" className="text-sm font-medium text-ink">
          Description
        </label>
        <textarea id="descriptionHtml" name="descriptionHtml" rows={5} className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="vendor" className="text-sm font-medium text-ink">
            Vendor
          </label>
          <input id="vendor" name="vendor" className={inputClass} />
        </div>
        <div>
          <label htmlFor="productType" className="text-sm font-medium text-ink">
            Product type
          </label>
          <input id="productType" name="productType" className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="status" className="text-sm font-medium text-ink">
          Status
        </label>
        <select id="status" name="status" defaultValue="DRAFT" className={inputClass}>
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Creating…" : "Create product"}
      </Button>
    </form>
  );
}
