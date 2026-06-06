"use client";

import Image from "next/image";
import Link from "next/link";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Price } from "@/components/ui/price";

export function WishlistView() {
  const { items, remove } = useWishlist();

  return (
    <Container className="py-12">
      <h1 className="text-3xl text-ink md:text-4xl">Your wishlist</h1>

      {items.length === 0 ? (
        <div className="mt-8">
          <p className="text-ink-soft">You haven’t saved anything yet.</p>
          <Button asChild className="mt-4">
            <Link href="/collections">Browse the collection</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.handle} className="group relative">
              <Link href={`/products/${item.handle}`} className="block">
                <div className="relative aspect-square overflow-hidden rounded-card bg-cream">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <h2 className="mt-3 text-sm font-medium text-ink group-hover:text-maroon">
                  {item.title}
                </h2>
                <Price className="mt-1" price={item.price} />
              </Link>
              <button
                type="button"
                onClick={() => remove(item.handle)}
                className="mt-2 text-xs text-ink-soft hover:text-maroon"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}
