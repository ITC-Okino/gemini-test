import type { MetadataRoute } from "next";

/**
 * サイトマップを生成する。
 */
export async function generateSitemap(): Promise<MetadataRoute.Sitemap> {
  // サイトマップを生成
  const sitemap: MetadataRoute.Sitemap = [
    {
      url: "/",
      lastModified: new Date(),
    },
  ];
  return sitemap;
}
