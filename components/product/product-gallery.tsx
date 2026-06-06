"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import type { CatalogImage } from "@/types/catalog";

export function ProductGallery({ images, title }: { images: CatalogImage[]; title: string }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return <div className="aspect-square w-full rounded-card bg-cream" aria-hidden="true" />;
  }

  const main = images[active] ?? images[0]!;

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-card bg-cream">
        <Image
          src={main.url}
          alt={main.altText || title}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          priority
        />
      </div>

      {images.length > 1 ? (
        <div className="mt-4 flex gap-3 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border-2",
                index === active ? "border-brass" : "border-transparent",
              )}
            >
              <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
