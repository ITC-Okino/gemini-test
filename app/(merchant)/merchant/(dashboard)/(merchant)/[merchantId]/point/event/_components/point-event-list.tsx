"use client";

import type { ListPointEventsType } from "@/app/(merchant)/merchant/(dashboard)/(merchant)/[merchantId]/point/event/_service/list-point-events";
import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { pointEventPointConditionOptions } from "@/core/lib/options/point-options";
import { merchantPointEventStatusOptions } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import type { PointEventStatus } from "@/db/schema/point.enum";
import { useRouter } from "next/navigation";
import React from "react";

type Props = {
  data: ListPointEventsType["pointEvents"];
  totalCount: number;
};

/**
 * [概要]
 * ポイントイベント一覧を表示するコンポーネント
 */
export default function PointEventList({ data, totalCount }: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListPointEventsType["pointEvents"][number]> =
    React.useMemo(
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
            options: merchantPointEventStatusOptions,
            multiple: true,
            queryType: "array",
          },
        ],
        columns: [
          // タイトル
          {
            accessorKey: "name",
            size: 256,
            header: "タイトル",
          },
          // ポイント数
          {
            accessorKey: "rewardPoint",
            header: "ポイント数",
            size: 128,
            cell: (info) => {
              return (
                <div className="text-end">
                  {(info.getValue() as number).toLocaleString()}
                </div>
              );
            },
          },
          // 対象店舗
          {
            accessorKey: "merchantStores",
            header: "対象店舗",
            size: 160,
            cell: (info) => {
              const value = info.getValue() as string[];
              return value.length > 0 ? value.join(", ") : "-";
            },
          },
          // ポイント種別
          {
            accessorKey: "pointCategory.name",
            header: "ポイント種別",
            size: 256,
          },
          // ポイント付与条件
          {
            accessorKey: "pointCondition",
            header: "ポイント付与条件",
            cell: (info) => {
              return getOptionName({
                options: pointEventPointConditionOptions,
                id: info.getValue() as string,
              });
            },
          },
          // 開始日
          {
            accessorKey: "validFrom",
            header: "開始日",
            cell: (info) => {
              return dateFormat(info.getValue() as Date, "yyyy年M月d日");
            },
          },
          // 終了日
          {
            accessorKey: "validTo",
            header: "終了日",
            cell: (info) => {
              return dateFormat(info.getValue() as Date, "yyyy年M月d日");
            },
          },
          // 付与数（付与ポイント数）
          {
            accessorKey: "assignedCount",
            header: "付与数",
            size: 208,
            cell: (info) => {
              const value = info.getValue() as number;
              const remainingPoint = (
                info.row.original.limitPoint - value
              ).toLocaleString();
              return (
                <div>
                  {value ? value.toLocaleString() : 0}
                  {value > 0 ? `（残り${remainingPoint}）` : undefined}
                </div>
              );
            },
          },
          // 上限ポイント数
          {
            accessorKey: "limitPoint",
            header: "上限ポイント数",
            cell: (info) => {
              return (info.getValue() as number).toLocaleString();
            },
          },
          // ステータス
          {
            accessorKey: "status",
            header: "ステータス",
            cell: (info) => {
              const status = info.getValue() as PointEventStatus;
              const node = getOptionNode({
                options: merchantPointEventStatusOptions,
                id: status,
              });
              return node;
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
      noDataText="ポイントイベントが登録されていません"
      onClickRow={(row) => {
        router.push(`./event/${row.original.id}`);
      }}
    />
  );
}
