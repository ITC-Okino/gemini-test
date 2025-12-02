import LinkCard from "@/app/(user)/_components/link-card";
import LinkCardItem from "@/app/(user)/_components/link-card-item";
import LinkItem from "@/app/(user)/_components/link-item";
import { getUserAccountCardWithBalance } from "@/app/(user)/_service/account/get-user-account-card-with-balance";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { Button } from "@/core/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/core/components/ui/dialog";
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";
import { DateTime } from "@/core/lib/date";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { pointUsagePreferenceOptions } from "@/core/lib/options/user-options";
import {
  AlertCircle,
  Gift,
  HelpCircle,
  History,
  Info,
  JapaneseYen,
  ScanLine,
  Settings,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import Subheader from "../../../_components/subheader";
import PaymentPayButton from "./_components/payment-pay-button";
import PaymentPointSummary from "./_components/payment-point-summary";
import { getPaymentPointSummary } from "./_service/get-payment-point-summary";
import { createChartOptionsByCategories } from "./_utils/create-chart-config";

/**
 * [概要]
 * ポイントページトップ
 *
 * [詳細]
 * - ポイントの累計表示
 */
export default async function Page() {
  const limitingYear = DateTime.now().year;

  const user = await checkUserWithAccount();

  // 全期間のポイントサマリーと指定年のポイントサマリーを取得
  const [totalSummary, yearLimitedSummary] = await Promise.all([
    getPaymentPointSummary(),
    getPaymentPointSummary({ year: limitingYear }),
  ]);

  // 指定年のポイントサマリーをもとにグラフの設定を作成
  const isZeroYearLimitedTotal = yearLimitedSummary.total === 0;
  const chartOptions = createChartOptionsByCategories(
    yearLimitedSummary.categories,
    { isZeroTotal: isZeroYearLimitedTotal },
  );

  // 利用者のポイント残高を取得
  const { balance } = await getUserAccountCardWithBalance();

  // 有効期限までの日数を計算
  const pointExpireDate = balance.expired?.pointExpire;
  const daysUntilExpiry = pointExpireDate
    ? DateTime.fromISO(pointExpireDate).diff(DateTime.now(), "days").days
    : null;

  // 有効期限が30日以内かどうかを判定
  const isNearExpiry = daysUntilExpiry !== null && daysUntilExpiry <= 30;

  const pointUsagePreferenceName = getOptionName({
    id: user.userAccount.pointUsagePreference,
    options: pointUsagePreferenceOptions,
  });

  return (
    <DashboardShell className="gap-0">
      <Subheader title="ポイント" cancelButton="/" />

      {/* ポイントの期限が近い案内 - 30日以内かつポイント残高がある場合のみ表示 */}
      {isNearExpiry && balance.result.pointBalance > 0 && (
        <div className="px-3 pt-3 pb-0">
          <div className="flex items-center gap-2 rounded-full border bg-background p-2">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <p className="text-destructive text-xs">
              ポイントの有効期限が近づいています
            </p>
          </div>
        </div>
      )}

      {/* ポイント残高表示コンポーネント */}
      <div className="p-3">
        <div className="space-between flex items-center rounded-xl bg-primary px-6 py-4 text-primary-foreground">
          <div className="flex flex-grow flex-col">
            <div className="flex w-full items-center gap-2">
              <span className="text-sm">ポイント残高</span>
            </div>

            <div className="mt-1 flex w-full items-center gap-1">
              {/* 残高 */}
              <span className="block flex-shrink-0 font-bold text-3xl">
                <span>
                  {formatCardVolume({
                    volume: balance.result.pointBalance,
                    expiredAt: balance.expired?.pointExpire,
                  })}
                </span>
                <span className="pl-1 font-normal text-base">pt</span>
              </span>
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="ml-3 p-0 hover:bg-transparent"
                  >
                    <HelpCircle className="h-6 w-6 text-primary-foreground" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="text-left font-lg font-semibold">
                      ご利用可能ポイント
                    </DialogTitle>
                  </DialogHeader>
                  <div className="flex flex-col gap-4">
                    <div>
                      <span className="font-semibold text-3xl">
                        {formatCardVolume({
                          volume: balance.result.pointBalance,
                          expiredAt: balance.expired?.pointExpire,
                        })}
                      </span>
                      <span className="ml-1">Pt</span>
                    </div>
                    <div className="flex text-sm">
                      <span>有効期限：</span>
                      <span>
                        {balance.expired?.pointExpire
                          ? DateTime.fromISO(
                              balance.expired.pointExpire,
                            ).toFormat("yyyy年M月d日")
                          : "なし"}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-xs">
                      ポイントの有効期限は自動で延長され、最後のご利用またはポイント獲得から1年間です。
                    </p>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {siteConfig.operationMode === "point" ? null : (
              <div className="mt-7 flex w-full items-center justify-between gap-1">
                <span className="text-primary-foreground text-sm">
                  {pointUsagePreferenceName}
                </span>
                <Link href="/payment/point/setting" prefetch={false}>
                  <Button className="flex items-center" variant="secondary">
                    <Settings className="h-4 w-4" />
                    <span className="ml-2 text-sm">設定</span>
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ポイントメニュー */}
      <div className="flex flex-col gap-2 p-3">
        {/** 上部のカード */}
        <LinkCard
          title="ポイントを貯める"
          className={
            siteConfig.operationMode === "point"
              ? "max-sm:[&>div]:justify-center max-sm:[&>div]:gap-3"
              : undefined
          }
          items={[
            siteConfig.operationMode === "point" ? null : (
              <LinkCardItem
                key="1"
                href={siteConfig.url}
                icon={JapaneseYen}
                label={siteConfig.name}
              />
            ),
            <LinkCardItem
              key="2"
              href="/payment/history?types=POINT"
              icon={History}
              label="獲得履歴"
            />,
            siteConfig.operationMode !== "point" &&
              siteConfig.provider.pointGuide && (
                <LinkCardItem
                  key="3"
                  href={siteConfig.provider.pointGuide}
                  icon={Info}
                  external
                  label={
                    <span>
                      ポイントの
                      <br />
                      貯め方
                    </span>
                  }
                />
              ),
            <LinkCardItem
              key="4"
              href="/payment/point/event/scan"
              icon={ScanLine}
              label={
                <span>
                  QRコード
                  <br />
                  読み取り
                </span>
              }
            />,
          ]}
        />

        {/** 下部のカード */}
        <LinkCard
          title="ポイントを使う"
          className={
            siteConfig.operationMode === "point"
              ? "max-sm:[&>div]:justify-center max-sm:[&>div]:gap-3"
              : undefined
          }
          items={[
            siteConfig.operationMode === "point" ? null : (
              <PaymentPayButton key="1" />
            ),
            <LinkCardItem
              key="2"
              href="/points/rewards"
              icon={Gift}
              label="ポイント交換"
            />,
            <LinkCardItem
              key="3"
              href="/payment/point/rewards/history"
              icon={History}
              label="交換履歴"
            />,
          ]}
        />

        {/* ポイント交換履歴（つかえるクーポンタブ）ページリンク */}
        <LinkItem
          label={
            <div className="flex flex-col gap-1.5">
              つかえるクーポン
              <span className="font-light text-xs">
                ポイント交換で獲得したクーポンです
              </span>
            </div>
          }
          href="/payment/point/rewards/history/use"
          variant="outline"
          icon={Ticket}
        />
      </div>

      {/* 累計獲得ポイント表示コンポーネント */}
      <div className="flex flex-col p-3">
        <PaymentPointSummary
          total={totalSummary.total}
          limitingYear={limitingYear}
          yearLimitedTotal={yearLimitedSummary.total}
          yearLimitedCategories={yearLimitedSummary.categories}
          yearLimitedChartConfig={chartOptions.config}
          yearLimitedChartCategories={chartOptions.categories}
          isZeroYearLimitedTotal={isZeroYearLimitedTotal}
        />
      </div>
    </DashboardShell>
  );
}
