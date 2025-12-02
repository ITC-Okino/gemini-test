import EmptyStateAlert from "@/app/_components/empty-state-alert";
import { dateFormat } from "@/core/lib/date";
import Link from "next/link";
import type { ListPointRewardUsageHistoryType } from "../_service/list-point-reward-history";

type Props = {
  pointRewardUsageHistoryList: ListPointRewardUsageHistoryType;
  storeId: string;
};

/**
 * ポイント交換商品利用履歴一覧コンポーネント
 */
export default function PointRewardUsageHistoryList({
  pointRewardUsageHistoryList,
  storeId,
}: Props) {
  return (
    <>
      {pointRewardUsageHistoryList.length > 0 ? (
        pointRewardUsageHistoryList.map((pointRewardUsageHistory, index) => (
          <Link
            href={`/store/${storeId}/payment/point-reward-usage-history/${pointRewardUsageHistory.id}`}
            className="block"
            prefetch={false}
            key={index}
          >
            <div className="color-foreground space-y-3 rounded-lg border bg-background p-4">
              {/* 取引日時 */}
              {pointRewardUsageHistory.usedAt ? (
                <div className="font-medium text-foreground text-sm">
                  {dateFormat(
                    pointRewardUsageHistory.usedAt,
                    "yyyy年M月d日 HH時mm分ss秒",
                  )}
                </div>
              ) : null}

              <div>
                {/* ポイント交換商品名 */}
                {pointRewardUsageHistory.name}
              </div>
            </div>
          </Link>
        ))
      ) : (
        <EmptyStateAlert title="ポイント交換商品利用履歴がありません" />
      )}
    </>
  );
}
