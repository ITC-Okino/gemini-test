"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { yenDisplayFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import React from "react";
import type { ListMerchantCouponUsageType } from "../../../_service/list-merchant-coupon-usage";

type Props = {
  data: ListMerchantCouponUsageType["usages"];
  totalCount: number;
};

/**
 * クーポン利用履歴一覧コンポーネント
 */
export default function MerchantCouponUsageList({ data, totalCount }: Props) {
  const config: DataTableConfig<ListMerchantCouponUsageType["usages"][number]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          {
            type: "search",
            name: "search",
            placeholder: placeholders.merchantStoreSearch,
          },
        ],
        columns: [
          // 店舗名
          {
            accessorKey: "merchantStoreName",
            header: "店舗名",
            size: 256,
          },

          // 利用日時
          {
            accessorKey: "usedAt",
            header: "利用日時",
            cell: (info) => {
              return dateFormat(
                info.getValue() as Date,
                "yyyy年M月d日 HH時mm分",
              );
            },
          },
          // 割引金額
          {
            accessorKey: "discountAmount",
            header: "割引金額",
            size: 128,
            cell: (info) => {
              return (
                <div className="text-end">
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
      totalCount={totalCount}
      toolbarItems={config.toolbarItems}
      noDataText="利用履歴がありません"
    />
  );
}
