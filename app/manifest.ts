import type { MetadataRoute } from "next";
import { siteConfig } from "./_config/site-config";

/**
 *
 * マニフェストファイル
 * PWAの設定を行う
 * https://nextjs.org/docs/app/building-your-application/configuring/progressive-web-apps
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#000000",
    icons: [
      {
        src: "/images/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
