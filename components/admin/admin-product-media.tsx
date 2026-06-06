import Image from "next/image";
import { Button } from "@/components/ui/button";
import { addImageAction, deleteImageAction } from "@/lib/admin/product-actions";
import type { AdminProduct } from "@/types/admin";

export function AdminProductMedia({
  product,
  productNumericId,
}: {
  product: AdminProduct;
  productNumericId: string;
}) {
  return (
    <section>
      <h2 className="font-display text-lg text-ink">Images</h2>

      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {product.media.map((media) => (
          <div key={media.id} className="relative aspect-square overflow-hidden rounded-card bg-cream">
            <Image
              src={media.url}
              alt={media.altText ?? product.title}
              fill
              sizes="120px"
              className="object-cover"
            />
            <form action={deleteImageAction} className="absolute right-1 top-1">
              <input type="hidden" name="productId" value={productNumericId} />
              <input type="hidden" name="mediaId" value={media.id} />
              <button
                type="submit"
                aria-label="Remove image"
                className="rounded-full bg-ivory/90 px-2 py-1 text-xs text-maroon shadow"
              >
                ✕
              </button>
            </form>
          </div>
        ))}
        {product.media.length === 0 ? (
          <p className="col-span-full text-sm text-ink-soft">No images yet.</p>
        ) : null}
      </div>

      <form action={addImageAction} className="mt-4 flex flex-wrap gap-2">
        <input type="hidden" name="productId" value={productNumericId} />
        <input
          name="src"
          type="url"
          required
          placeholder="https://image-url.jpg"
          className="min-w-64 flex-1 rounded-md border border-ink/20 px-3 py-2 text-sm text-ink focus:border-brass focus:outline-none"
        />
        <Button type="submit" variant="outline">
          Add image
        </Button>
      </form>
      <p className="mt-1 text-xs text-ink-soft">
        Shopify ingests the URL and re-hosts it on its CDN.
      </p>
    </section>
  );
}
