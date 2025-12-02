"use client";

import type { GetPointIssuanceSummaryType } from "@/app/(provider)/provider/(dashboard)/point/issuance-summary/_service/get-point-issuance-summary";
import DataTable from "@/core/components/data-table/data-table";
import type { DataTableConfig } from "@/core/types/data-table";
import React from "react";

type Props = {
  data: GetPointIssuanceSummaryType;
};

/**
 * ポイント発行集計一覧
 */
export default function PointIssuanceSummaryList({ data }: Props) {
  const config: DataTableConfig<
    GetPointIssuanceSummaryType["summaries"][number]
  > = React.useMemo(
    () => ({
      toolbarItems: [
        // キーワード検索
        {
          type: "search",
          name: "search",
          placeholder: "イベント名で検索",
        },
      ],
      columns: [
        // イベント名
        {
          accessorKey: "name",
          header: "イベント名",
          size: 300,
        },
        // 付与数
        {
          accessorKey: "issuanceCount",
          header: "付与数",
          size: 200,
          cell: (info) => {
            return (info.getValue() as number).toLocaleString();
          },
        },
      ],
    }),
    [],
  );

  return (
    <DataTable
      columns={config.columns}
      data={data.summaries}
      totalCount={data.count}
      toolbarItems={config.toolbarItems}
      noDataText="ポイントイベントが登録されていません"
    />
  );
}
