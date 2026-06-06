import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config/site";

/**
 * Static routes only for now. Phase 1 extends this with collection and product
 * URLs pulled from the Shopify Storefront API.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/about", "/contact"];

  return staticRoutes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.6,
  }));
}
