import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { getCollections } from "@/lib/shopify";
import { buildMetadata } from "@/lib/seo/metadata";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { CollectionSummary } from "@/types/catalog";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Collections",
  description: "Browse every Mishree Brass Works collection of handcrafted brass décor.",
  path: "/collections",
});

export default async function CollectionsPage() {
  let collections: CollectionSummary[] = [];
  if (isShopifyConfigured()) {
    try {
      collections = await getCollections();
    } catch (error) {
      console.error("Failed to load collections:", error);
    }
  }

  return (
    <Container className="py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Collections", href: "/collections" },
        ]}
      />
      <h1 className="mt-4 text-3xl text-ink md:text-4xl">Collections</h1>

      {collections.length === 0 ? (
        <p className="mt-8 text-ink-soft">No collections to show yet.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.handle}`}
              className="group block overflow-hidden rounded-card bg-cream"
            >
              <div className="relative aspect-[4/3]">
                {collection.image ? (
                  <Image
                    src={collection.image.url}
                    alt={collection.image.altText || collection.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <h2 className="font-display text-lg text-ink group-hover:text-maroon">
                  {collection.title}
                </h2>
                {collection.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">
                    {collection.description}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
