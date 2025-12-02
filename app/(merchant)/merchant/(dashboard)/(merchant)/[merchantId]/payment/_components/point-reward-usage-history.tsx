"use client";

import { useRouter } from "next/navigation";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { dateTimeDisplayJpWithSecondFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import type { ListPointRewardUsageHistoriesType } from "../_service/list-merchant-point-reward-usage-histories";

type Props = {
  result: ListPointRewardUsageHistoriesType;
};

/**
 * [概要]
 * ポイント交換商品利用履歴を一覧表示する。
 */
export default function PaymentRewardUsageHistoryList({ result }: Props) {
  const router = useRouter();

  // ポイント交換商品利用履歴一覧の定義
  const config: DataTableConfig<
    ListPointRewardUsageHistoriesType["usages"][0]
  > = React.useMemo(
    () => ({
      toolbarItems: [
        // キーワード検索
        {
          type: "search",
          name: "search",
          placeholder: placeholders.keywordSearch,
        },
      ],
      columns: [
        // 利用日時
        {
          accessorKey: "pointRewardUsage.usedAt",
          id: "tranAt",
          header: "利用日時",
          size: 256,
          cell: (info) => {
            const date = info.getValue() as Date;
            return dateTimeDisplayJpWithSecondFn(date);
          },
        },
        // ポイント交換商品名
        {
          accessorKey: "name",
          id: "name",
          header: "ポイント交換商品名",
        },
        // 利用店舗
        {
          accessorKey: "pointRewardUsage.merchantStoreName",
          id: "merchantStoreName",
          header: "利用店舗",
        },
        // 申し込み番号
        {
          accessorKey: "paymentOrderId",
          id: "paymentOrderId",
          header: "申し込み番号",
        },
        // 交換ポイント
        {
          accessorKey: "requiredPoint",
          id: "requiredPoint",
          header: "交換ポイント",
          size: 128,
          cell: (info) => {
            const amount = info.getValue() as number;
            return (
              // 右寄せにする
              <div className="flex justify-end">{amount}</div>
            );
          },
        },
      ],
    }),
    [],
  );

  return (
    <DataTable
      columns={config.columns}
      disableViewOptions={false}
      data={result.usages}
      noDataText="利用履歴はありません"
      toolbarItems={config.toolbarItems}
      totalCount={result.count}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`./point-reward-usage-history/${row.original.id}`);
      }}
    />
  );
}
