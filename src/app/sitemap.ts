import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";
import { getVisibleCategories } from "@/config/categories.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const categories = getVisibleCategories();

  return [
    {
      url: siteConfig.siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...categories.map((cat) => ({
      url: `${siteConfig.siteUrl}/cursos/${cat.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ];
}
