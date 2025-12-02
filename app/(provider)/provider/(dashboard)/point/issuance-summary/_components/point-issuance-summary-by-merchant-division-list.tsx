"use client";

import type { GetPointIssuanceSummaryByMerchantDivisionType } from "@/app/(provider)/provider/(dashboard)/point/issuance-summary/_service/get-point-issuance-summary-by-merchant-division";
import DataTable from "@/core/components/data-table/data-table";
import type { DataTableConfig } from "@/core/types/data-table";
import React from "react";

type Props = {
  data: GetPointIssuanceSummaryByMerchantDivisionType;
  sponsorOptions: {
    id: string;
    name: string;
  }[];
};

/**
 * 加盟店・部門別ポイント発行集計一覧
 */
export default function PointIssuanceSummaryByMerchantDivisionList({
  data,
  sponsorOptions,
}: Props) {
  const config: DataTableConfig<
    GetPointIssuanceSummaryByMerchantDivisionType["summaries"][number]
  > = React.useMemo(
    () => ({
      toolbarItems: [
        // キーワード検索
        {
          type: "search",
          name: "search",
          placeholder: "加盟店名・部門名で検索",
        },
        // 主催フィルター
        {
          type: "faceted",
          name: "sponsor",
          title: "主催",
          options: sponsorOptions,
          multiple: true,
          queryType: "array",
        },
      ],
      columns: [
        // 主催（加盟店名または部門名）
        {
          accessorKey: "sponsor",
          header: "主催",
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
    [sponsorOptions],
  );

  return (
    <DataTable
      columns={config.columns}
      data={data.summaries}
      totalCount={data.count}
      toolbarItems={config.toolbarItems}
      noDataText="加盟店・部門が登録されていません"
    />
  );
}
