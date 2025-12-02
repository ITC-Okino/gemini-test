import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { Alert, AlertTitle } from "@/core/components/ui/alert";
import {
  AlertCircle,
  BookOpenText,
  CreditCard,
  History,
  MessageSquare,
  Store,
  Ticket,
} from "lucide-react";
import LinkCard from "../../_components/link-card";
import LinkCardItem from "../../_components/link-card-item";
import LinkItem from "../../_components/link-item";
import Subheader from "../../_components/subheader";
import { isUserCancelScheduled } from "../../_service/account/is-user-cancel-scheduled";
import { checkUserWithAccount } from "../../_service/provider/check-user-with-account.ts";
import PaymentUserBalanceCards from "./_components/payment-user-balance-cards";

/**
 * [概要]
 * 支払いページトップ
 *
 * [詳細]
 * - 残高表示
 * - 各ページへの遷移
 */
export default async function Page() {
  // 退会予定かどうか
  const [user, isCancelScheduled] = await Promise.all([
    // ログインユーザー
    checkUserWithAccount(),

    // 退会予定かどうか
    isUserCancelScheduled(),
  ]);

  return (
    <DashboardShell className="gap-3">
      <Subheader title={siteConfig.name} cancelButton="/" />

      <div className="flex flex-col gap-3 px-3">
        {/* 退会手続き予定アラート */}
        {isCancelScheduled && (
          <Alert className="flex p-4" variant="fill-destructive">
            <AlertCircle className="size-6" />
            <AlertTitle className="mb-0 ml-2 leading-6">
              退会済みのため残高のチャージはできません
            </AlertTitle>
          </Alert>
        )}

        <div className="flex flex-col gap-6">
          {/* 残高表示コンポーネント */}
          <PaymentUserBalanceCards
            pointUsagePreference={user.userAccount.pointUsagePreference}
          />

          {/* ショートカットアイコン */}
          <LinkCard
            items={[
              <LinkCardItem
                key="1"
                icon={Ticket}
                label="クーポン"
                href="/payment/coupon"
              />,
              <LinkCardItem
                key="2"
                icon={Store}
                label="使えるお店"
                href="/stores/map"
              />,
              <LinkCardItem
                key="3"
                icon={CreditCard}
                label="カード番号"
                href="/payment/card-info"
              />,
              <LinkCardItem
                key="4"
                icon={History}
                label="利用履歴"
                href="/payment/history"
              />,
            ]}
          />

          <div className="flex flex-col gap-2">
            <LinkItem
              label="ご利用ガイド"
              href={siteConfig.provider.guide}
              variant="outline"
              icon={BookOpenText}
              newTab
            />

            {siteConfig.provider.storeRequestUrl ? (
              <LinkItem
                label="使えるお店をリクエスト"
                href={siteConfig.provider.storeRequestUrl}
                variant="outline"
                icon={MessageSquare}
                newTab
              />
            ) : null}

            {siteConfig.provider.merchantRequestUrl ? (
              <LinkItem
                label="加盟店募集"
                href={siteConfig.provider.merchantRequestUrl}
                variant="outline"
                icon={Store}
                newTab
              />
            ) : null}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
