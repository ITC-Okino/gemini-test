import type { MetadataRoute } from "next";

import { isProduction } from "@/core/lib/utils/process";

export default function robots(): MetadataRoute.Robots {
  if (isProduction) {
    // 本番環境
    return {
      rules: [
        {
          userAgent: "*",
          allow: ["/home", "/local", "/process", "/stores", "/contents"],
          disallow: "/",
        },
      ],
      sitemap: `${process.env.NEXT_PUBLIC_APP_URL}/sitemap.xml`,
    };
  }
  // 全て拒否
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
