import type { MetadataRoute } from "next";
import { getPublishedSlugs } from "@/lib/data/public";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getPublishedSlugs();
  return [
    { url: siteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: siteUrl("/journal"), changeFrequency: "weekly", priority: 0.8 },
    ...pages.map((p) => ({
      url: siteUrl(`/journal/${p.slug}`),
      lastModified: p.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
