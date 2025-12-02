"use client";

import type { ListSettlementsType } from "@/app/(provider)/provider/(dashboard)/settlement/_service/list-settlements";
import DataTable from "@/core/components/data-table/data-table";
import { DateTime, dateFormat } from "@/core/lib/date";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { settlementStatusOptions } from "@/core/lib/options/status-options";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";

type Props = {
  data: ListSettlementsType["settlements"];
  totalCount: number;
  merchantId?: string;
};

/**
 * [概要]
 * 精算一覧を表示するコンポーネント
 */
export default function SettlementList({
  data,
  totalCount,
  merchantId,
}: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListSettlementsType["settlements"][number]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          // ステータス
          {
            type: "faceted",
            name: "status",
            title: "ステータス",
            options: settlementStatusOptions,
            multiple: true,
            queryType: "array",
          },
        ],
        columns: [
          // 対象年月
          {
            id: "date",
            header: "対象年月",
            maxSize: 150,
            cell: (info) =>
              DateTime.fromFormat(
                info.row.original.settlementPeriodFrom,
                "yyyyMMdd",
              ).toFormat("yyyy年M月"),
          },
          // 期間
          {
            id: "period",
            header: "期間",
            minSize: 300,
            cell: (info) => {
              const from = dateFormat(
                DateTime.fromFormat(
                  info.row.original.settlementPeriodFrom,
                  "yyyyMMdd",
                ).toJSDate(),
                "yyyy年M月d日",
              );
              const to = dateFormat(
                DateTime.fromFormat(
                  info.row.original.settlementPeriodTo,
                  "yyyyMMdd",
                ).toJSDate(),
                "yyyy年M月d日",
              );
              return `${from} - ${to}`;
            },
          },
          // ステータス
          {
            accessorKey: "status",
            header: "ステータス",
            maxSize: 150,
            cell: (info) => {
              const status = info.getValue() as string;
              const node = getOptionNode({
                options: settlementStatusOptions,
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
      noDataText="精算データが登録されていません"
      onClickRow={(row) => {
        router.push(
          merchantId
            ? `/merchant/${merchantId}/settlement/${row.original.settlementPeriodFrom}-${row.original.settlementPeriodTo}`
            : `/provider/settlement/${row.original.settlementPeriodFrom}-${row.original.settlementPeriodTo}/merchants`,
        );
      }}
    />
  );
}
