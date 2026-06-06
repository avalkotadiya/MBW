import type { Metadata } from "next";
import { AdminImportForm } from "@/components/admin/admin-import-form";
import { AdminNotice } from "@/components/admin/admin-notice";
import { isAdminConfigured } from "@/lib/admin/products";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Import — Admin", robots: { index: false } };

export default function AdminImportPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl text-ink">Bulk import</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Paste CSV with a header row. Columns: <code>title</code>, <code>price</code>,{" "}
        <code>status</code>, <code>vendor</code>, <code>productType</code>, <code>description</code>,{" "}
        <code>tags</code> (tags separated by <code>;</code>). Always dry-run first.
      </p>

      {isAdminConfigured() ? (
        <div className="mt-6">
          <AdminImportForm />
        </div>
      ) : (
        <div className="mt-6">
          <AdminNotice
            title="Admin not connected"
            message="Set SHOPIFY_ADMIN_API_ACCESS_TOKEN to import products."
          />
        </div>
      )}
    </div>
  );
}
