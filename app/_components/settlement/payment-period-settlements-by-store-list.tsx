"use client";

import type { listPaymentPeriodMerchantStoreSettlementsType } from "@/app/_service/settlement/list-payment-period-merchant-store-settlements";
import DataTable from "@/core/components/data-table/data-table";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
type Props = {
  settlementPeriod: string; // 精算対象開始日-精算対象終了日（YYYYMMDD-YYYYMMDD）
  settlement: listPaymentPeriodMerchantStoreSettlementsType;
  merchantId?: string; // ログインユーザーが加盟店の場合は指定
};

export default function PaymentPeriodSettlementsByStoreList({
  settlementPeriod,
  settlement,
  merchantId,
}: Props) {
  const router = useRouter();
  // データテーブルの定義
  const config: DataTableConfig<
    listPaymentPeriodMerchantStoreSettlementsType[number]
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
        // 加盟店ID
        {
          accessorKey: "merchantStore.id",
          header: "加盟店ID",
          minSize: 150,
        },
        // 加盟店名
        {
          accessorKey: "merchant.name",
          header: "加盟店名",
          minSize: 150,
        },
        // 店舗名
        {
          accessorKey: "merchantStore.name",
          header: "店舗名",
          minSize: 150,
        },
      ],
    }),
    [],
  );

  return (
    <DataTable
      columns={config.columns}
      data={settlement}
      toolbarItems={config.toolbarItems}
      noDataText="精算データが登録されていません"
      disablePagenation
      onClickRow={(row) => {
        router.push(
          merchantId
            ? `/merchant/${merchantId}/settlement/${settlementPeriod}/stores/${row.original.merchantStore.id}`
            : `/provider/settlement/${settlementPeriod}/stores/${row.original.merchantStore.id}`,
        );
      }}
    />
  );
}
