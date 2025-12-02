import { siteConfig } from "@/app/_config/site-config";
import type { Metadata } from "next";

interface LayoutProps {
  children?: React.ReactNode;
}

// OG情報を生成する。
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `${siteConfig.name}が使えるお店一覧｜${siteConfig.name}`,
    openGraph: {
      title: `${siteConfig.name}が使えるお店一覧｜${siteConfig.name}`,
    },
  };
}

export default async function SettingsLayout(props: LayoutProps) {
  const { children } = props;

  return (
    <div className="flex w-full max-w-2xl flex-1 flex-col">{children}</div>
  );
}
