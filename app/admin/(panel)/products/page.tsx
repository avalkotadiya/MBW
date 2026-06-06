import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminNotice } from "@/components/admin/admin-notice";
import { AdminProductSearch } from "@/components/admin/admin-product-search";
import { Button } from "@/components/ui/button";
import { isAdminConfigured, listAdminProducts, productGidToId } from "@/lib/admin/products";
import type { AdminProductList } from "@/types/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Products — Admin", robots: { index: false } };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; after?: string }>;
}) {
  if (!isAdminConfigured()) {
    return (
      <AdminNotice
        title="Admin not connected"
        message="Set SHOPIFY_ADMIN_API_ACCESS_TOKEN to manage products."
      />
    );
  }

  const { q, status, after } = await searchParams;
  const queryParts = [q?.trim(), status ? `status:${status}` : ""].filter(Boolean);

  let list: AdminProductList = { products: [], hasNextPage: false, endCursor: null };
  try {
    list = await listAdminProducts({
      first: 20,
      after: after ?? null,
      query: queryParts.join(" ") || null,
    });
  } catch (error) {
    return (
      <AdminNotice
        tone="error"
        title="Couldn’t load products"
        message={error instanceof Error ? error.message : "Unknown error."}
      />
    );
  }

  const nextParams = new URLSearchParams();
  if (q) nextParams.set("q", q);
  if (status) nextParams.set("status", status);
  if (list.endCursor) nextParams.set("after", list.endCursor);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Products</h1>
        <Button asChild>
          <Link href="/admin/products/new">New product</Link>
        </Button>
      </div>

      <div className="mt-6">
        <AdminProductSearch initialQuery={q ?? ""} initialStatus={status ?? ""} />
      </div>

      <div className="mt-6 overflow-x-auto rounded-card border border-cream">
        <table className="w-full text-sm">
          <thead className="bg-ivory-100 text-left text-xs uppercase tracking-wide text-ink-soft">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Inventory</th>
              <th className="px-4 py-3">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream">
            {list.products.map((product) => (
              <tr key={product.id} className="hover:bg-ivory-100">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/products/${productGidToId(product.id)}`}
                    className="flex items-center gap-3"
                  >
                    <span className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded bg-cream">
                      {product.featuredImageUrl ? (
                        <Image
                          src={product.featuredImageUrl}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <span className="font-medium text-ink">{product.title}</span>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={product.status} />
                </td>
                <td className="px-4 py-3 text-ink-soft">{product.totalInventory}</td>
                <td className="px-4 py-3 text-ink">
                  {product.price ? `${product.currencyCode ?? ""} ${product.price}` : "—"}
                </td>
              </tr>
            ))}
            {list.products.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-ink-soft">
                  No products found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {list.hasNextPage && list.endCursor ? (
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link href={`/admin/products?${nextParams.toString()}`}>Load more</Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles =
    status === "ACTIVE"
      ? "bg-green-100 text-green-800"
      : status === "DRAFT"
        ? "bg-amber-100 text-amber-800"
        : "bg-ink/10 text-ink-soft";
  return <span className={`rounded-full px-2 py-0.5 text-xs ${styles}`}>{status.toLowerCase()}</span>;
}
