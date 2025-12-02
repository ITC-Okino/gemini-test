import "./globals.css";
import "@/core/lib/valibot/i18n";

import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";

import { Toaster } from "@/core/components/ui/toaster";
import { absoluteUrl, cn } from "@/core/lib/utils";
import { siteConfig } from "./_config/site-config";

interface RootLayoutProps {
  children: React.ReactNode;
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL),
  title: {
    default: `${siteConfig.name} | ${siteConfig.provider.prefecture}${siteConfig.provider.name}の地域ポイントサービス`,
    template: "%s",
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  openGraph: {
    type: "website",
    locale: "ja-JP",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: absoluteUrl(siteConfig.ogImage),
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-icon.png",
  },
  manifest: "/site.webmanifest",
  formatDetection: {
    telephone: false, // 電話番号の自動リンク化を無効化
  },
};

export default async function RootLayout({ children }: RootLayoutProps) {
  return (
    <html suppressHydrationWarning lang="ja">
      <head />
      <body
        className={cn(
          "flex min-h-screen w-full flex-col bg-muted font-sans antialiased",
        )}
      >
        <div className="flex w-full flex-1 flex-col items-center">
          {children}
        </div>
        <Toaster />
        <Analytics />
        <SpeedInsights />
        {/* <Footer /> */}
      </body>
    </html>
  );
}
