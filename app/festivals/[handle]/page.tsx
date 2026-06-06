import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { FestivalHero } from "@/components/festival/festival-hero";
import { ProductGrid } from "@/components/product/product-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { getActiveFestivals, getFestival } from "@/lib/festivals";
import { getCollection } from "@/lib/shopify";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, festivalJsonLd } from "@/lib/seo/jsonld";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { BreadcrumbItem } from "@/types";
import type { ProductSummary } from "@/types/catalog";

export const revalidate = 3600;

type Params = { params: Promise<{ handle: string }> };

export function generateStaticParams() {
  return getActiveFestivals().map((festival) => ({ handle: festival.handle }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { handle } = await params;
  const festival = getFestival(handle);
  if (!festival) return {};
  return buildMetadata({
    title: festival.seoTitle ?? festival.name,
    description: festival.seoDescription ?? festival.intro,
    path: `/festivals/${festival.handle}`,
  });
}

export default async function FestivalPage({ params }: Params) {
  const { handle } = await params;
  const festival = getFestival(handle);
  if (!festival) notFound();

  let products: ProductSummary[] = [];
  if (isShopifyConfigured()) {
    const collection = await getCollection(festival.collectionHandle).catch(() => null);
    products = collection?.products ?? [];
  }

  const crumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Festivals", href: "/festivals" },
    { label: festival.name, href: `/festivals/${festival.handle}` },
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={festivalJsonLd(festival)} />
      <FestivalHero festival={festival} />
      <Container className="py-12">
        <Breadcrumbs items={crumbs} />
        <p className="mt-6 max-w-2xl text-ink-soft">{festival.intro}</p>
        <div className="mt-10">
          <ProductGrid products={products} />
        </div>
      </Container>
    </>
  );
}
