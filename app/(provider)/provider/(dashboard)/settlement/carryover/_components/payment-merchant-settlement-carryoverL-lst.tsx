"use client";

import DataTable from "@/core/components/data-table/data-table";
import { yenDisplayFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useMemo } from "react";
import type { ListPaymentMerchantSettlementCarryoversType } from "../_service/list-payment-merchant-settlement-carryovers";

type Props = {
  data: ListPaymentMerchantSettlementCarryoversType["carryoverList"];
};

/**
 * 加盟店別精算データの繰越残高データを表示する
 */
export default function PaymentMerchantSettlementCarryoverList({
  data,
}: Props) {
  // データテーブルの定義
  const config: DataTableConfig<
    ListPaymentMerchantSettlementCarryoversType["carryoverList"][number]
  > = useMemo(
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
        // 加盟店ID
        {
          accessorKey: "merchant.id",
          header: "加盟店ID",
          maxSize: 150,
        },
        // 加盟店名
        {
          accessorKey: "merchant.name",
          header: "加盟店名",
          minSize: 200,
        },
        // 前期からの繰越額
        {
          accessorKey: "prevPeriodCarryoverAmount",
          header: "前期からの繰越額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // 翌月への繰越額
        {
          accessorKey: "nextPeriodCarryoverAmount",
          header: "翌月への繰越額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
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
      data={data}
      toolbarItems={config.toolbarItems}
      noDataText="精算データが登録されていません"
    />
  );
}
