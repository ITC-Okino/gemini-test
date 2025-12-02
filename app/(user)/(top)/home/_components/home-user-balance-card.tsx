"use client";

import type { UserAccountCardWithBalanceResult } from "@/app/(user)/_service/account/get-user-account-card-with-balance";
import { useCachedUserAccountCardBalance } from "@/app/(user)/_service/account/use-cached-user-account-card-with-balance";
import { siteConfig } from "@/app/_config/site-config";
import { buttonVariants } from "@/core/components/ui/button";
import { Card } from "@/core/components/ui/card";
import { Skeleton } from "@/core/components/ui/skeleton";
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";
import { cn } from "@/core/lib/utils";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { HomeUserBalanceActionButtons } from "./home-user-balance-action-buttons";

/**
 * ホーム画面の残高表示カード。
 */
export default function HomeUserBalanceCard() {
  const { data: balance, isLoading: isLoadingBalance } =
    useCachedUserAccountCardBalance();

  return (
    <Card className="flex flex-col overflow-hidden rounded-xl bg-primary text-primary-foreground">
      {balance ? (
        <HomeUserBalanceCardContent balance={balance} />
      ) : isLoadingBalance ? (
        <HomeUserBalanceCardSkeletonContent />
      ) : (
        <HomeUserLoginPromptCard />
      )}
    </Card>
  );
}

function HomeUserBalanceCardContent({
  balance,
}: { balance: UserAccountCardWithBalanceResult["balance"] }) {
  const labelMap =
    siteConfig.operationMode !== "point"
      ? {
          top: {
            href: "/payment",
            title: `${siteConfig.name}残高`,
            balance: formatCardVolume({
              volume: balance.result.valueBalance,
              expiredAt: balance.expired?.valueExpire,
            }),
            balanceUnit: "円",
            showPaymentButtons: true,
          },
          bottom: "point-balance" as const,
        }
      : {
          top: {
            href: null,
            title: "ポイント残高",
            balance: formatCardVolume({
              volume: balance.result.pointBalance,
              expiredAt: balance.expired?.pointExpire,
            }),
            balanceUnit: "pt",
            showPaymentButtons: false,
          },
          bottom: "point-link" as const,
        };

  return (
    <>
      {/** 上部コンポーネント */}
      <div
        className={cn(
          "flex flex-col justify-center gap-1 bg-primary px-6 text-primary-foreground",
          labelMap.top.showPaymentButtons
            ? "min-h-[156px]"
            : "min-h-[96px] pt-1",
        )}
      >
        <div className="flex w-full justify-between font-semibold">
          <span className="text-sm">{labelMap.top.title}</span>
        </div>

        {/** 残高 */}
        <div className="flex w-full justify-between gap-1 pt-0.5 pb-1">
          <div className="flex-shrink-0">
            <span className="font-bold text-3xl">{labelMap.top.balance}</span>
            <span className="ml-1">{labelMap.top.balanceUnit}</span>
          </div>

          {labelMap.top.href ? (
            <Link
              href={labelMap.top.href}
              className="hover:opacity-80"
              prefetch={false}
            >
              <span className="flex items-center gap-2 p-2 font-semibold text-sm">
                詳細
                <ChevronRightIcon className="h-4 w-4" />
              </span>
            </Link>
          ) : null}
        </div>

        {/** 決済遷移ボタン */}
        {labelMap.top.showPaymentButtons ? (
          <div className="pt-2">
            <HomeUserBalanceActionButtons />
          </div>
        ) : null}
      </div>

      {/** 下部コンポーネント */}
      {labelMap.bottom === "point-balance" ? (
        <div className="flex min-h-[80px] flex-col justify-center gap-1 bg-background px-6 pt-2 text-foreground">
          <div className="flex w-full justify-between">
            <span className="font-semibold text-sm">ポイント残高</span>
          </div>

          <div className="flex w-full justify-between gap-1">
            {/** 残高 */}
            <Link
              href={`${siteConfig.operationMode === "point" ? "/payment" : "/payment/point"}`}
              className="block flex-shrink-0 hover:opacity-80"
              prefetch={false}
            >
              <span className="font-bold text-2xl">
                {formatCardVolume({
                  volume: balance.result.pointBalance,
                  expiredAt: balance.expired?.pointExpire,
                })}
              </span>
              <span className="ml-1">Pt</span>
            </Link>

            {/** 決済遷移ボタン */}
            {siteConfig.operationMode === "point" ? (
              <HomeUserBalanceActionButtons />
            ) : null}
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          "flex flex-col justify-center px-6",
          labelMap.bottom === "point-balance"
            ? "min-h-[64px] bg-background pb-2"
            : "min-h-[76px] bg-primary",
        )}
      >
        <Link
          href="/payment/point"
          className={buttonVariants({
            variant: "secondary",
            className: "flex w-full items-center justify-center gap-2",
          })}
          prefetch={false}
        >
          <span className="min-w-[212px] text-center">
            ポイントを貯める・使う
          </span>
          <ChevronRightIcon className="size-4" />
        </Link>
      </div>
    </>
  );
}

function HomeUserBalanceCardSkeletonContent() {
  return (
    <>
      {/** 上部コンポーネント */}
      <div className="flex min-h-[96px] items-end gap-2.5 px-6 py-4">
        <Skeleton className="h-10 w-full rounded-lg bg-primary-hover" />
        <Skeleton className="h-10 w-24 rounded-lg bg-primary-hover" />
      </div>

      {/** 下部コンポーネント */}
      <div className="flex min-h-[88px] items-start px-6 py-4">
        <Skeleton className="h-10 w-full rounded-lg bg-primary-hover" />
      </div>
    </>
  );
}

function HomeUserLoginPromptCard() {
  return (
    <>
      {/** 上部コンポーネント */}
      <div className="flex min-h-[96px] flex-col justify-end gap-2.5 px-6 py-4">
        <p className="text-center font-semibold text-sm">
          ログインすると{siteConfig.name}やポイントなど
          <br />
          すべての機能をご利用いただけます
        </p>
      </div>

      {/** 下部コンポーネント */}
      <div className="flex min-h-[88px] flex-col justify-start px-6 py-4">
        <Link
          href="/login"
          className={buttonVariants({
            variant: "outline",
            className: "w-full text-accent-foreground",
          })}
          prefetch={false}
        >
          ログイン・新規会員登録
        </Link>
      </div>
    </>
  );
}
