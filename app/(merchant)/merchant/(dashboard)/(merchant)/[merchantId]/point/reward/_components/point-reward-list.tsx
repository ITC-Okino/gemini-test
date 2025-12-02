"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { pointRewardCategoryOptions } from "@/core/lib/options/point-options";
import { merchantPointRewardStatusOptions } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListPointRewardsType } from "../_service/list-point-rewards";

type Props = {
  data: ListPointRewardsType["pointRewards"];
  totalCount: number;
};

/**
 * [概要]
 * ポイント交換商品一覧を表示するコンポーネント
 */
export default function PointRewardList({ data, totalCount }: Props) {
  const router = useRouter();

  // 商品種別のオプションをフィルタリング（クーポン、体験）
  const filteredPointRewardCategoryOptions = pointRewardCategoryOptions.filter(
    (option) =>
      option.id === PointRewardCategoryEnum.COUPON ||
      option.id === PointRewardCategoryEnum.EXPERIENCE,
  );

  // データテーブルの定義
  const config: DataTableConfig<ListPointRewardsType["pointRewards"][number]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          // キーワード検索
          {
            type: "search",
            name: "search",
            placeholder: placeholders.keywordSearch,
          },
          // 商品種別
          {
            type: "faceted",
            name: "category",
            title: "商品種別",
            options: filteredPointRewardCategoryOptions,
          },
          // ステータス
          {
            type: "faceted",
            name: "status",
            title: "ステータス",
            options: merchantPointRewardStatusOptions,
          },
        ],
        columns: [
          // 商品名
          {
            accessorKey: "name",
            header: "商品名",
            size: 256,
          },
          // 商品種別
          {
            accessorKey: "category",
            header: "商品種別",
            size: 128,
            cell: (info) => {
              return getOptionNode({
                options: filteredPointRewardCategoryOptions,
                id: info.getValue() as string,
              });
            },
          },
          // 利用できる店舗
          {
            accessorKey: "merchantStore.name",
            header: "利用できる店舗",
            size: 128,
            cell: (info) => {
              const value = info.getValue() as string | null;
              return <div>{value ? value : "すべての店舗"}</div>;
            },
          },
          // 上限数
          {
            accessorKey: "limitCount",
            header: "上限数",
            size: 128,
            cell: (info) => {
              const value = info.getValue() as number | null;
              return <div>{value ? numberDisplayFn(value) : "無制限"}</div>;
            },
          },
          // 申込件数
          {
            accessorKey: "exchangeCount",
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
                options: merchantPointRewardStatusOptions,
                id: info.getValue() as string,
              });
            },
          },
        ],
      }),
      [filteredPointRewardCategoryOptions],
    );

  return (
    <DataTable
      columns={config.columns}
      data={data}
      totalCount={totalCount}
      toolbarItems={config.toolbarItems}
      noDataText="ポイント交換商品が登録されていません"
      onClickRow={(row) => {
        router.push(`./reward/${row.original.id}`);
      }}
    />
  );
}
