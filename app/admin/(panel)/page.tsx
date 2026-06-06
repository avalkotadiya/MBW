import type { Metadata } from "next";
import Link from "next/link";
import { AdminNotice } from "@/components/admin/admin-notice";
import { Button } from "@/components/ui/button";
import {
  getAdminStats,
  isAdminConfigured,
  listAdminProducts,
  productGidToId,
} from "@/lib/admin/products";
import type { AdminProductRow, AdminStats } from "@/types/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminDashboardPage() {
  if (!isAdminConfigured()) {
    return (
      <AdminNotice
        title="Admin not connected"
        message="Set SHOPIFY_ADMIN_API_ACCESS_TOKEN (and your store domain) to manage products."
      />
    );
  }

  let stats: AdminStats = { total: 0, active: 0, draft: 0 };
  let recent: AdminProductRow[] = [];
  try {
    const [statsResult, list] = await Promise.all([
      getAdminStats(),
      listAdminProducts({ first: 5 }),
    ]);
    stats = statsResult;
    recent = list.products;
  } catch (error) {
    return (
      <AdminNotice
        tone="error"
        title="Couldn’t load admin data"
        message={error instanceof Error ? error.message : "Unknown error."}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Dashboard</h1>
        <Button asChild>
          <Link href="/admin/products/new">New product</Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total products" value={stats.total} />
        <Stat label="Active" value={stats.active} />
        <Stat label="Draft" value={stats.draft} />
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg text-ink">Recently updated</h2>
          <Link href="/admin/products" className="text-sm text-maroon hover:underline">
            All products →
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-cream rounded-card border border-cream">
          {recent.map((product) => (
            <li key={product.id}>
              <Link
                href={`/admin/products/${productGidToId(product.id)}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-ivory-100"
              >
                <span className="text-sm text-ink">{product.title}</span>
                <span className="text-xs uppercase tracking-wide text-ink-soft">
                  {product.status.toLowerCase()}
                </span>
              </Link>
            </li>
          ))}
          {recent.length === 0 ? (
            <li className="px-4 py-3 text-sm text-ink-soft">No products yet.</li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-card border border-cream bg-ivory-100 p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-3xl text-ink">{value}</p>
    </div>
  );
}
