"use client";

import { siteConfig } from "@/app/_config/site-config";
import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import { Card } from "@/core/components/ui/card";
import { Switch } from "@/core/components/ui/switch";
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";
import { cn } from "@/core/lib/utils";

type PaymentBalanceFormProps = {
  className?: string;
  valueBalance: number | null;
  pointBalance: number | null;
  shouldUsePoint?: boolean;
};

/**
 * [概要]
 * 残高とポイントの表示、ポイント使用設定フォーム
 *
 * [詳細]
 * - 残高とポイントの金額を表示する
 * - ポイントがある場合、支払いでの使用可否を切り替えられる
 */
export function PaymentBalanceForm(props: PaymentBalanceFormProps) {
  const { refreshWithSearchParam, isPending } = useSearchParamsRefresh();

  function onChangeShouldUsePoint(value: boolean) {
    refreshWithSearchParam({
      appends: [{ name: "shouldUsePoint", values: [value.toString()] }],
    });
  }

  return (
    <Card className={cn("flex flex-col gap-2 p-6", props.className)}>
      {siteConfig.operationMode === "point" ? null : (
        <div className="flex items-center justify-between">
          <span className="text-sm">残高</span>
          <span className="flex items-baseline gap-1 font-bold text-lg">
            <span>{formatCardVolume({ volume: props.valueBalance })}</span>
            <span className="font-medium text-sm">円</span>
          </span>
        </div>
      )}

      {props.pointBalance || siteConfig.operationMode === "point" ? (
        <>
          <div className="flex items-center justify-between">
            <span className="text-sm">ポイント</span>
            <span className="flex items-baseline gap-1 font-bold text-lg">
              <span>{formatCardVolume({ volume: props.pointBalance })}</span>
              <span className="font-medium text-sm">pt</span>
            </span>
          </div>

          {siteConfig.operationMode === "point" ? null : (
            <div
              className={cn(
                "mt-1 ml-auto flex items-center justify-center gap-2",
                isPending && "pointer-events-none cursor-not-allowed",
              )}
            >
              <label htmlFor="should-use-point" className="text-sm">
                ポイントを支払いに使う
              </label>
              <Switch
                id="should-use-point"
                disabled={isPending}
                checked={props.shouldUsePoint}
                onCheckedChange={onChangeShouldUsePoint}
                className="disabled:opacity-100"
              />
            </div>
          )}
        </>
      ) : null}
    </Card>
  );
}
