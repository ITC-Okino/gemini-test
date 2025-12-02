import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { BookOpenText } from "lucide-react";
import AppLinks from "../../_components/app-links";
import { FrequentlyUsedContentProcessList } from "../../_components/frequently-used-content-process-list";
import LinkItem from "../../_components/link-item";
import HomeTab from "../_components/home-tab";
import ContentInformationList from "./_components/content-information-list";
import HomeUserBalanceCard from "./_components/home-user-balance-card";
import PersonalizationPromptCard from "./_components/personalization-prompt-card";
import SnsLinks from "./_components/sns-links";
import UtilityEmphasizedApps from "./_components/utility-emphasized-apps";
import WeatherAndClean from "./_components/weather-and-clean";

/** 24時間ごとに再生成 */
export const revalidate = 86400;

/**
 * [概要]
 * 各自治体スーパーアプリのトップページ（ホームタブ）
 */
export default async function Page() {
  return (
    <>
      {/* タブ */}
      <HomeTab tab="home" />

      {/** コンテンツ */}
      <DashboardShell className="px-3 pt-4">
        {/* ゴミ・天気 */}
        <WeatherAndClean />

        {/** 記事一覧 */}
        <ContentInformationList />

        {/* 残高表示カード */}
        <HomeUserBalanceCard />

        {/* パーソナライズ情報の設定を催促するカード */}
        <div className="flex flex-col gap-2.5">
          <LinkItem
            label="ご利用ガイド"
            href={siteConfig.provider.guide}
            variant="outline"
            icon={BookOpenText}
            newTab
          />
          <PersonalizationPromptCard />
        </div>

        {/* よく利用される手続き */}
        <FrequentlyUsedContentProcessList suspense viewAllUrl limit={8} />

        {/* 便利なアプリケーション */}
        {siteConfig.provider.link?.utilityApps ? (
          <AppLinks
            title="便利なアプリケーション"
            links={siteConfig.provider.link.utilityApps}
          />
        ) : null}

        {/* よく使うアプリケーション（特大） */}
        <UtilityEmphasizedApps />

        {/** SNSリンク */}
        <SnsLinks />
      </DashboardShell>
    </>
  );
}
