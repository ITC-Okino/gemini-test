"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import React from "react";
import type { ListPointEventHistoryType } from "../_service/list-point-event-history";

type Props = {
  data: ListPointEventHistoryType["history"];
  totalCount: number;
};

/**
 * [概要]
 * ポイントイベント履歴一覧を表示するコンポーネント
 */
export default function PointEventHistoryList({ data, totalCount }: Props) {
  // データテーブルの定義
  const config: DataTableConfig<ListPointEventHistoryType["history"][number]> =
    React.useMemo(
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
          // ユーザーID
          {
            accessorKey: "userId",
            header: "ユーザーID",
          },
          // 氏名
          {
            accessorKey: "userName",
            header: "氏名",
          },
          // 付与日時
          {
            accessorKey: "tranAt",
            header: "付与日時",
            size: 256,
            cell: (info) => {
              return dateFormat(
                info.getValue() as Date,
                "yyyy年M月d日 HH時mm分ss秒",
              );
            },
          },
          // 取引番号
          {
            accessorKey: "orderId",
            header: "取引番号",
          },
          // 位置情報
          {
            accessorKey: "hasLocation",
            header: "位置情報",
            cell: (info) => {
              return info.getValue() ? "有" : "無";
            },
          },
          // 付与方法
          {
            accessorKey: "methodType",
            header: "付与方法",
            cell: (info) => {
              const value = info.getValue();
              return value === "MANUAL" ? "手動" : value || "MPM";
            },
          },
          // 付与者
          {
            accessorKey: "providerMember.email",
            header: "付与者",
            cell: (info) => {
              const value = info.getValue();
              return info.row.original.methodType === "MANUAL" && value
                ? value
                : "-";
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
      noDataText="履歴データがありません"
    />
  );
}
