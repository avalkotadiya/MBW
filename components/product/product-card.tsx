import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/ui/price";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import type { ProductSummary } from "@/types/catalog";

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <div className="group relative">
      <WishlistButton
        item={{
          handle: product.handle,
          title: product.title,
          imageUrl: product.featuredImage?.url ?? null,
          price: product.price,
          availableForSale: product.availableForSale,
        }}
        className="absolute right-2 top-2 z-10"
      />

      <Link href={`/products/${product.handle}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-card bg-cream">
          {product.featuredImage ? (
            <Image
              src={product.featuredImage.url}
              alt={product.featuredImage.altText || product.title}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-ink-soft">
              No image
            </div>
          )}
          {!product.availableForSale ? (
            <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2 py-1 text-xs text-ivory">
              Sold out
            </span>
          ) : null}
        </div>
        <h3 className="mt-3 text-sm font-medium text-ink group-hover:text-maroon">{product.title}</h3>
        <Price className="mt-1" price={product.price} compareAt={product.compareAtPrice} />
      </Link>
    </div>
  );
}
