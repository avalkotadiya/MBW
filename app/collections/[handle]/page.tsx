import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { ProductGrid } from "@/components/product/product-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { getAllCollectionHandles, getCollection } from "@/lib/shopify";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, collectionJsonLd } from "@/lib/seo/jsonld";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { BreadcrumbItem } from "@/types";

export const revalidate = 3600;

type Params = { params: Promise<{ handle: string }> };

export async function generateStaticParams() {
  if (!isShopifyConfigured()) return [];
  try {
    const handles = await getAllCollectionHandles();
    return handles.map((entry) => ({ handle: entry.handle }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { handle } = await params;
  const collection = await getCollection(handle).catch(() => null);
  if (!collection) return {};
  return buildMetadata({
    title: collection.seo.title ?? collection.title,
    description: collection.seo.description ?? collection.description,
    path: `/collections/${collection.handle}`,
    image: collection.image?.url,
  });
}

export default async function CollectionPage({ params }: Params) {
  const { handle } = await params;
  const collection = await getCollection(handle);
  if (!collection) notFound();

  const crumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Collections", href: "/collections" },
    { label: collection.title, href: `/collections/${collection.handle}` },
  ];

  return (
    <Container className="py-12">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={collectionJsonLd(collection)} />

      <Breadcrumbs items={crumbs} />
      <header className="mt-4 max-w-2xl">
        <h1 className="text-3xl text-ink md:text-4xl">{collection.title}</h1>
        {collection.description ? (
          <p className="mt-3 text-ink-soft">{collection.description}</p>
        ) : null}
      </header>

      <div className="mt-10">
        <ProductGrid products={collection.products} />
      </div>
    </Container>
  );
}
