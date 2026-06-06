import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";

/** Builds per-page metadata with a canonical URL and Open Graph defaults. */
export function buildMetadata({
  title,
  description,
  path = "/",
  image,
}: {
  title: string;
  description?: string;
  path?: string;
  image?: string;
}): Metadata {
  const url = new URL(path, siteConfig.url).toString();
  const desc = description ?? siteConfig.description;

  return {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: desc,
      url,
      siteName: siteConfig.name,
      type: "website",
      images: image ? [{ url: image }] : undefined,
    },
  };
}
