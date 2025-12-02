import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // サーバーアクションの設定
    serverActions: {
      // 一括アップロードのサイズを考慮して3mbとする。
      bodySizeLimit: "3mb",
      allowedOrigins:
        process.env.APP_ENV === "development" ? ["localhost:3000"] : undefined,
    },
    // クライアントルーティングのキャッシュ
    staleTimes: {
      dynamic: 180, // 3分間キャッシュする。
      static: 600, // 10分間キャッシュする。
    },
    // 認証中にページ遷移が発生した場合に、専用のページへ遷移させる。
    authInterrupts: true,
  },
  images: {
    remotePatterns:
      process.env.APP_ENV === "development"
        ? [
            {
              protocol: "http",
              // vercel blogをImage Optimizerの対象にする必要がある。
              hostname: "*",
            },
            {
              protocol: "https",
              // vercel blogをImage Optimizerの対象にする必要がある。
              hostname: "*",
            },
          ]
        : [
            {
              protocol: "https",
              // vercel blogをImage Optimizerの対象にする必要がある。
              hostname: "**.public.blob.vercel-storage.com",
            },
          ],
  },
  async headers() {
    return [
      {
        source: "/api/auth",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: process.env.NEXT_PUBLIC_APP_URL,
          },
        ],
      },
      {
        // /apiを除いて、他の場合には、以下のヘッダを追加する
        // https://nextjs.org/docs/app/building-your-application/routing/middleware#matching-paths
        source: "/((?!api).*)",
        headers: [
          // https://nextjs.org/docs/app/building-your-application/configuring/progressive-web-apps#8-securing-your-application
          {
            // 他のサイトでiframeで埋め込まれてクリックジャックされることを防ぐ
            // https://nextjs.org/docs/app/api-reference/next-config-js/headers#x-frame-options
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            // ファイルの内容をContent-Typeから判断するようにブラウザに伝える
            // https://nextjs.org/docs/app/api-reference/next-config-js/headers#x-content-type-options
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
