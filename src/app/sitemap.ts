import type { MetadataRoute } from "next";
import { getLastModified } from "@/db/last-modified";
import { siteConfig } from "@/lib/site-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const modified = await getLastModified();
  const { url } = siteConfig;

  return [
    { url, lastModified: modified.home, priority: 1.0 },
    {
      url: `${url}/projects`,
      lastModified: modified.projects,
      priority: 0.9,
    },
    { url: `${url}/about`, lastModified: modified.about, priority: 0.8 },
    { url: `${url}/lessons`, lastModified: modified.lessons, priority: 0.7 },
    { url: `${url}/resume`, lastModified: modified.resume, priority: 0.8 },
    { url: `${url}/contact`, lastModified: modified.contact, priority: 0.8 },
    ...Object.entries(modified.project).map(([slug, lastModified]) => ({
      url: `${url}/projects/${slug}`,
      lastModified,
      priority: 0.7,
    })),
  ];
}
