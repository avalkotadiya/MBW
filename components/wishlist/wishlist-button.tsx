"use client";

import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { cn } from "@/lib/utils/cn";
import type { WishlistItem } from "@/types/wishlist";

export function WishlistButton({ item, className }: { item: WishlistItem; className?: string }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(item.handle);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        toggle(item);
      }}
      aria-pressed={saved ? "true" : "false"}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 shadow-sm transition-colors hover:text-maroon",
        saved ? "text-maroon" : "text-ink",
        className,
      )}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
      </svg>
    </button>
  );
}
