// Change the dynamic behavior of a layout or page to fully static or fully dynamic.

import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { getUserAccountCard } from "../_service/get-user-account-card";

/**
 * [概要]
 * カード番号表示
 */
export default async function Page() {
  const cardInfo = await getUserAccountCard();

  return (
    <DashboardShell>
      <Subheader title="カード番号" backButton />

      <div className="flex flex-col items-center justify-center px-3">
        {/* ロゴ */}
        <div className="mb-3 py-3">
          <img
            alt={`${siteConfig.name}のロゴ`}
            src="/images/logo.svg"
            height="40"
            className="h-10"
          />
        </div>

        {/* SuperAppのロゴ */}
        {/* <div className="mb-6 flex items-center gap-2 p-2">
          <div className="h-6 w-6 rounded-[5px] bg-[#D9D9D9]" />

          <img
            alt={`${siteConfig.name}のロゴ`}
            src="/images/super-app-logo.svg"
            height={24}
            className="h-[24px]"
          />
        </div> */}

        <div className="w-full rounded-xl border bg-background">
          <div className="flex w-full items-center justify-between border-b p-4">
            <span className="font-semibold">カード番号</span>
            <span>{cardInfo.cardNo.replace(/(\d{4})/g, "$1 ").trim()}</span>
          </div>
          <div className="flex w-full items-center justify-between p-4">
            <span className="font-semibold">PIN番号</span>
            <span>{cardInfo.pinCode}</span>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
