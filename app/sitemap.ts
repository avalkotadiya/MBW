import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config/site";
import { getAllCollectionHandles, getAllProductHandles } from "@/lib/shopify";
import { getActiveFestivals } from "@/lib/festivals";
import { getArticles } from "@/lib/blog";
import { isShopifyConfigured } from "@/lib/utils/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/collections",
    "/festivals",
    "/blog",
    "/about",
    "/contact",
  ].map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.6,
  }));

  const festivalRoutes: MetadataRoute.Sitemap = getActiveFestivals().map((festival) => ({
    url: `${siteConfig.url}/festivals/${festival.handle}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  if (!isShopifyConfigured()) return [...staticRoutes, ...festivalRoutes];

  try {
    const [products, collections, articles] = await Promise.all([
      getAllProductHandles(),
      getAllCollectionHandles(),
      getArticles(100).catch(() => []),
    ]);

    const collectionRoutes: MetadataRoute.Sitemap = collections.map((entry) => ({
      url: `${siteConfig.url}/collections/${entry.handle}`,
      lastModified: new Date(entry.updatedAt),
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const productRoutes: MetadataRoute.Sitemap = products.map((entry) => ({
      url: `${siteConfig.url}/products/${entry.handle}`,
      lastModified: new Date(entry.updatedAt),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
      url: `${siteConfig.url}/blog/${article.handle}`,
      lastModified: new Date(article.publishedAt),
      changeFrequency: "monthly",
      priority: 0.5,
    }));

    return [
      ...staticRoutes,
      ...festivalRoutes,
      ...collectionRoutes,
      ...productRoutes,
      ...articleRoutes,
    ];
  } catch (error) {
    console.error("Failed to build dynamic sitemap entries:", error);
    return [...staticRoutes, ...festivalRoutes];
  }
}
