"use client";

import { useStartPayment } from "@/app/(user)/_components/use-start-payment";
import { siteConfig } from "@/app/_config/site-config";
import { Button, buttonVariants } from "@/core/components/ui/button";
import { Card } from "@/core/components/ui/card";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { pointUsagePreferenceOptions } from "@/core/lib/options/user-options";
import type { PointUsagePreference } from "@/db";
import { ChevronRight, JapaneseYen } from "lucide-react";
import Link from "next/link";

type Props = {
  point: string;
  pointUsagePreference: PointUsagePreference;
};

/**
 * 決済残高表示カードのポイント部分。
 */
export default function PaymentUserBalanceCardPoint({
  point,
  pointUsagePreference,
}: Props) {
  const { startPayment, isStartingPayment } = useStartPayment();

  const pointUsagePreferenceName = getOptionName({
    id: pointUsagePreference,
    options: pointUsagePreferenceOptions,
  });

  return (
    <Card className="flex flex-col justify-between overflow-hidden rounded-xl">
      <div className="flex gap-2 bg-primary px-6 py-4 text-primary-foreground">
        <div className="flex w-full flex-col justify-between gap-1">
          <div className="flex w-full items-center gap-2">
            <span className="text-sm">ポイント残高</span>
            {pointUsagePreferenceName && (
              <span className="rounded-full bg-secondary px-2.5 py-1 font-bold text-secondary-foreground text-xs">
                {pointUsagePreferenceName}
              </span>
            )}
          </div>

          <div className={`"mt-2" flex w-full justify-between gap-1`}>
            {/* 残高 */}
            <span className="block flex-shrink-0 font-bold text-2xl">
              <span>{point}</span>
              <span className="pl-1 font-normal text-base">pt</span>
            </span>
          </div>
        </div>

        <div className="flex items-center">
          <Link
            href="/payment/point"
            className={buttonVariants({
              className: "!p-0 h-full w-6 bg-transparent hover:bg-transparent",
            })}
            prefetch={false}
          >
            <ChevronRight />
          </Link>
        </div>
      </div>

      {siteConfig.operationMode === "point" && (
        <div className="flex gap-2 bg-background px-6 py-4">
          <Button
            className="w-full"
            variant="secondary"
            disabled={isStartingPayment}
            onClick={() => startPayment("pay")}
          >
            <JapaneseYen />
            <span className="w-full">支払う</span>
          </Button>
        </div>
      )}
    </Card>
  );
}
