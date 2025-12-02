"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { providerPointRewardStatusOptions } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListOPGiftRewardsType } from "../_service/list-op-gift-rewards";

type Props = {
  data: ListOPGiftRewardsType["opGiftRewards"];
  totalCount: number;
};

/**
 * [概要]
 * OPギフト商品一覧を表示するコンポーネント
 */
export default function OPGiftRewardList({ data, totalCount }: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<
    ListOPGiftRewardsType["opGiftRewards"][number]
  > = React.useMemo(
    () => ({
      toolbarItems: [
        // キーワード検索
        {
          type: "search",
          name: "search",
          placeholder: placeholders.keywordSearch,
        },
        // ステータス
        {
          type: "faceted",
          name: "status",
          title: "ステータス",
          options: providerPointRewardStatusOptions,
        },
      ],
      columns: [
        // 商品名
        {
          accessorKey: "name",
          header: "商品名",
          size: 256,
        },
        // 交換ポイント数
        {
          accessorKey: "requiredPoint",
          header: "交換ポイント数",
          size: 128,
          cell: (info) => {
            return <div>{numberDisplayFn(info.getValue() as number)}</div>;
          },
        },
        // OPギフトコード残数
        {
          accessorKey: "availableGiftCodeCount",
          header: "コード残数",
          size: 128,
          cell: (info) => {
            return <div>{numberDisplayFn(info.getValue() as number)}</div>;
          },
        },
        // 申込件数
        {
          accessorKey: "applicationCount",
          header: "申込件数",
          size: 128,
          cell: (info) => {
            return <div>{numberDisplayFn(info.getValue() as number)}</div>;
          },
        },
        // 交換終了日
        {
          accessorKey: "rewardEndAt",
          header: "交換終了日",
          cell: (info) => {
            return dateFormat(info.getValue() as Date, "yyyy年M月d日");
          },
        },
        // ステータス
        {
          accessorKey: "status",
          header: "ステータス",
          cell: (info) => {
            return getOptionNode({
              options: providerPointRewardStatusOptions,
              id: info.getValue() as string,
            });
          },
        },
      ],
    }),
    [],
  );

  return (
    <DataTable
      columns={config.columns}
      data={data}
      totalCount={totalCount}
      toolbarItems={config.toolbarItems}
      noDataText="小田急ポイント交換商品が登録されていません"
      onClickRow={(row) => {
        router.push(`./op-gift/${row.original.id}`);
      }}
    />
  );
}
