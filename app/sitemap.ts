import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config/site";
import { getAllCollectionHandles, getAllProductHandles } from "@/lib/shopify";
import { isShopifyConfigured } from "@/lib/utils/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = ["", "/collections", "/about", "/contact"].map(
    (route) => ({
      url: `${siteConfig.url}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: route === "" ? 1 : 0.6,
    }),
  );

  if (!isShopifyConfigured()) return staticRoutes;

  try {
    const [products, collections] = await Promise.all([
      getAllProductHandles(),
      getAllCollectionHandles(),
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

    return [...staticRoutes, ...collectionRoutes, ...productRoutes];
  } catch (error) {
    console.error("Failed to build dynamic sitemap entries:", error);
    return staticRoutes;
  }
}
