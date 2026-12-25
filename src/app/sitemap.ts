import type { MetadataRoute } from "next";
import { cases } from "@/content/cases";
import { identity } from "@/content/identity";

export const dynamic = "force-static";

const CASE_PRIORITY = 0.8;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${identity.siteUrl}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    ...cases.map((file) => ({
      url: `${identity.siteUrl}/projects/${file.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: CASE_PRIORITY,
    })),
  ];
}
