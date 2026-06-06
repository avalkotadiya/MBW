import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getArticles } from "@/lib/blog";
import { buildMetadata } from "@/lib/seo/metadata";
import { isShopifyConfigured } from "@/lib/utils/env";
import type { ArticleSummary } from "@/types/blog";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Journal",
  description: "Stories on craft, care, and devotion from Mishree Brass Works.",
  path: "/blog",
});

export default async function BlogPage() {
  let articles: ArticleSummary[] = [];
  if (isShopifyConfigured()) {
    try {
      articles = await getArticles();
    } catch (error) {
      console.error("Failed to load articles:", error);
    }
  }

  return (
    <Container className="py-12">
      <h1 className="text-3xl text-ink md:text-4xl">Journal</h1>

      {articles.length === 0 ? (
        <p className="mt-8 text-ink-soft">No articles yet.</p>
      ) : (
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link key={article.id} href={`/blog/${article.handle}`} className="group block">
              <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-cream">
                {article.image ? (
                  <Image
                    src={article.image.url}
                    alt={article.image.altText || article.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : null}
              </div>
              <h2 className="mt-3 font-display text-lg text-ink group-hover:text-maroon">
                {article.title}
              </h2>
              {article.excerpt ? (
                <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{article.excerpt}</p>
              ) : null}
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
