"use client";

import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import { dateFormat } from "@/core/lib/date";
import { cn } from "@/core/lib/utils";
import {
  type PaymentTransactionVolumeType,
  PaymentTransactionVolumeTypeEnum,
} from "@/db/enum";

type Props = {
  // 現在選択されている残高の種類
  volumeType: PaymentTransactionVolumeType;
  // 地域Pay残高
  valueBalance: {
    volume: number;
    expiredAt: string;
  };
  // ポイント残高
  pointBalance: {
    volume: number;
    expiredAt: string;
  };
};

/**
 * ユーザーの残高を表示するコンポーネント
 * 地域Pay残高とポイント残高を表示する
 * また、明細データの表示を切り替える。
 */
export default function UserBalanceCards({
  volumeType,
  valueBalance,
  pointBalance,
}: Props) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* 地域Pay残高 */}
      <DisplayBalanceCard
        volumeType={PaymentTransactionVolumeTypeEnum.VALUE}
        volume={valueBalance.volume}
        expiredAt={new Date(valueBalance.expiredAt)}
        active={volumeType === PaymentTransactionVolumeTypeEnum.VALUE}
      />
      {/* ポイント残高 */}
      <DisplayBalanceCard
        volumeType={PaymentTransactionVolumeTypeEnum.POINT}
        volume={pointBalance.volume}
        expiredAt={new Date(pointBalance.expiredAt)}
        active={volumeType === PaymentTransactionVolumeTypeEnum.POINT}
      />
    </div>
  );
}

function DisplayBalanceCard({
  volumeType,
  volume,
  expiredAt,
  active,
}: {
  volumeType: PaymentTransactionVolumeType;
  volume: number;
  expiredAt: Date;
  active: boolean;
}) {
  const { refreshWithSearchParam } = useSearchParamsRefresh();
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
    <div
      className={cn(
        "flex cursor-pointer flex-col gap-2 rounded-xl border p-6",
        active && "border-primary",
      )}
      onClick={() =>
        // searchParamsにvolumeTypeを追加
        refreshWithSearchParam({
          appends: [{ name: "volumeType", values: [volumeType] }],
          // 他のパラメータを削除
          deletes: ["type", "page", "pageSize", "search"],
        })
      }
    >
      {/* タイトル */}
      <div>{volumeType === "VALUE" ? "地域Pay残高" : "ポイント残高"}</div>
      {/* 残高 */}
      <div className="items-baseline font-semibold">
        <span className="font-semibold text-4xl">{volume}</span>
        <span className="text-2xl">{` ${volumeType === "VALUE" ? "円" : "pt"}`}</span>
      </div>
      {/* 有効期限 */}
      <div className="text-muted-foreground">
        有効期限:{dateFormat(expiredAt, "yyyy年M月d日")}
      </div>
    </div>
  );
}
