import type { Metadata } from "next";
import Link from "next/link";
import { AdminProductCreateForm } from "@/components/admin/admin-product-create-form";

export const metadata: Metadata = { title: "New product — Admin", robots: { index: false } };

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/products" className="text-sm text-maroon hover:underline">
        ← Products
      </Link>
      <h1 className="mt-2 font-display text-2xl text-ink">New product</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Create the product, then set price and images on the next screen.
      </p>
      <div className="mt-6">
        <AdminProductCreateForm />
      </div>
    </div>
  );
}
