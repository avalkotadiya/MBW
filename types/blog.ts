import type { CatalogImage } from "@/types/catalog";

export type ArticleSummary = {
  id: string;
  handle: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  image: CatalogImage | null;
  author: string | null;
};

export type Article = ArticleSummary & {
  contentHtml: string;
  seo: { title: string | null; description: string | null };
};
