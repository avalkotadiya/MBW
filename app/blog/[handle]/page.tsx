import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { JsonLd } from "@/components/seo/json-ld";
import { getArticle, getArticles } from "@/lib/blog";
import { buildMetadata } from "@/lib/seo/metadata";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { BreadcrumbItem } from "@/types";

export const revalidate = 3600;

type Params = { params: Promise<{ handle: string }> };

export async function generateStaticParams() {
  if (!isShopifyConfigured()) return [];
  try {
    const articles = await getArticles(100);
    return articles.map((article) => ({ handle: article.handle }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { handle } = await params;
  const article = await getArticle(handle).catch(() => null);
  if (!article) return {};
  return buildMetadata({
    title: article.seo.title ?? article.title,
    description: article.seo.description ?? article.excerpt,
    path: `/blog/${article.handle}`,
    image: article.image?.url,
  });
}

export default async function ArticlePage({ params }: Params) {
  const { handle } = await params;
  const article = await getArticle(handle);
  if (!article) notFound();

  const crumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Journal", href: "/blog" },
    { label: article.title, href: `/blog/${article.handle}` },
  ];

  return (
    <Container className="py-12">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={articleJsonLd(article)} />

      <Breadcrumbs items={crumbs} />

      <article className="mx-auto mt-6 max-w-3xl">
        <h1 className="text-3xl text-ink md:text-4xl">{article.title}</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {new Date(article.publishedAt).toLocaleDateString("en-IN")}
          {article.author ? ` · ${article.author}` : ""}
        </p>

        {article.image ? (
          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-card bg-cream">
            <Image
              src={article.image.url}
              alt={article.image.altText || article.title}
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover"
              priority
            />
          </div>
        ) : null}

        {/* Article body is merchant-authored content from Shopify Admin. */}
        <div
          className="mt-8 space-y-4 text-ink-soft [&_a]:text-maroon [&_a]:underline [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:text-ink [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{ __html: article.contentHtml }}
        />
      </article>
    </Container>
  );
}
