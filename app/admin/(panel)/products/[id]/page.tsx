import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNotice } from "@/components/admin/admin-notice";
import { AdminProductEditForm } from "@/components/admin/admin-product-edit-form";
import { AdminProductMedia } from "@/components/admin/admin-product-media";
import { AdminVariantPrice } from "@/components/admin/admin-variant-price";
import { getAdminProduct, idToProductGid, isAdminConfigured } from "@/lib/admin/products";
import type { AdminProduct } from "@/types/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit product — Admin", robots: { index: false } };

type Params = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Params) {
  if (!isAdminConfigured()) {
    return (
      <AdminNotice
        title="Admin not connected"
        message="Set SHOPIFY_ADMIN_API_ACCESS_TOKEN to manage products."
      />
    );
  }

  const { id } = await params;
  let product: AdminProduct | null = null;
  try {
    product = await getAdminProduct(idToProductGid(id));
  } catch (error) {
    return (
      <AdminNotice
        tone="error"
        title="Couldn’t load product"
        message={error instanceof Error ? error.message : "Unknown error."}
      />
    );
  }
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/products" className="text-sm text-maroon hover:underline">
        ← Products
      </Link>
      <h1 className="mt-2 font-display text-2xl text-ink">{product.title}</h1>

      <div className="mt-6 space-y-10">
        <AdminProductEditForm product={product} productNumericId={id} />
        <AdminVariantPrice product={product} productNumericId={id} />
        <AdminProductMedia product={product} productNumericId={id} />
      </div>
    </div>
  );
}
