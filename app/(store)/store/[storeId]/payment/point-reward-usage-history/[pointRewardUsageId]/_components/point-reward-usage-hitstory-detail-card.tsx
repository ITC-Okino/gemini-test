import { Card } from "@/core/components/ui/card";
import { Tag } from "@/core/components/ui/tag";
import { dateFormat } from "@/core/lib/date";
import PaymentOrderCopyButton from "../../../_components/payment-order-copy-button";
import type { GetPointRewardUsageHistoryReturnType } from "../_service/get-point-reward-usage-history";

type Props = {
  pointRewardUsageHistory: GetPointRewardUsageHistoryReturnType;
};

/**
 * ポイント交換商品利用履歴詳細
 */
export async function PointRewardUsageHistoryDetailsCard({
  pointRewardUsageHistory,
}: Props) {
  return (
    <Card className="space-y-6 p-6">
      {/* 売上金額 */}
      <div className="flex flex-col items-center gap-4">
        {/* バッジ */}
        <div className="flex flex-col gap-2">
          <Tag variant="muted" size="md">
            ポイント交換商品
          </Tag>
        </div>

        {/* ポイント交換商品名 */}
        <div>{pointRewardUsageHistory.name}</div>

        {/* 利用日時 */}
        <time className="text-muted-foreground text-xs leading-4">
          {pointRewardUsageHistory.usedAt
            ? dateFormat(
                pointRewardUsageHistory.usedAt,
                "yyyy年M月d日 HH時mm分ss秒",
              )
            : null}
        </time>
      </div>

      {/* 内訳 */}
      <div className="flex flex-col gap-2 border-t pt-6">
        <div className="flex justify-between gap-2 text-card-foreground text-sm">
          <dt className="shrink-0">交換ポイント</dt>
          <dd>{pointRewardUsageHistory.payment.price}ポイント</dd>
        </div>
      </div>

      {/* 決済情報詳細 */}
      <div className="flex flex-col gap-2 border-t pt-6 text-sm">
        {/* 取引番号 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="flex-shrink-0">申し込み番号</dt>
          <dd className="flex items-center gap-1">
            {pointRewardUsageHistory.payment.paymentOrderId}
            <PaymentOrderCopyButton
              text={pointRewardUsageHistory.payment.paymentOrderId ?? ""}
            />
          </dd>
        </div>
      </div>
    </Card>
  );
}
