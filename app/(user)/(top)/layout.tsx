import { siteConfig } from "@/app/_config/site-config";
import type { Metadata } from "next";
import Header from "../_components/header";

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export const metadata: Metadata = {
  title: `${siteConfig.name}｜${siteConfig.provider.prefecture}${siteConfig.provider.name}の地域ポイントサービス`,
};

/**
 * 各自治体スーパーアプリのトップページ
 */
export default async function TopLayout(props: DashboardLayoutProps) {
  return (
    <div className="flex w-full max-w-2xl flex-1 flex-col bg-muted">
      <div className="grid w-full grid-cols-1">
        {/* ヘッダー */}
        <Header />

        {/* 子要素 */}
        {props.children}
      </div>
    </div>
  );
}
