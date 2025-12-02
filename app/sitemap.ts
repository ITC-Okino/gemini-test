import type { MetadataRoute } from "next";
import { generateSitemap } from "./_service/sitemap/generate-sitemap";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return await generateSitemap();
}
