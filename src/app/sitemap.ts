import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";
import { getPublicCategoriesWithCounts } from "@/lib/courses-repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const categories = await getPublicCategoriesWithCounts();

  return [
    {
      url: siteConfig.siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.siteUrl}/validar`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...categories.map((cat) => ({
      url: `${siteConfig.siteUrl}/cursos/${cat.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ];
}
