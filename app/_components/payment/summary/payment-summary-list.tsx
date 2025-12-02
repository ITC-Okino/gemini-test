"use client";

import DataTable from "@/core/components/data-table/data-table";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { paymentHistoryStatusOptions } from "@/core/lib/options/status-options";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import type { GetPaymentSummaryType } from "../../../_service/payment/summary/get-payment-summary";

type Props = {
  merchantId?: string; // 加盟店ID（自治体アプリで利用する場合は指定しない）
  paymentSummary: GetPaymentSummaryType;
};

/**
 * 決済サマリーの一覧
 *
 * [概要]
 * 決済サマリーの一覧を表示する。
 */
export default function PaymentSummaryList({
  merchantId,
  paymentSummary,
}: Props) {
  // searchParams
  const searchParams = useSearchParams();

  const router = useRouter();

  // 店舗一覧の定義
  const config: DataTableConfig<GetPaymentSummaryType["data"][0]> =
    React.useMemo(
      () => ({
        toolbarItems: [],
        columns: [
          // 取引種別
          {
            accessorKey: "paymentType",
            id: "paymentType",
            header: "取引種別",
            cell: (info) => {
              const payemtType = info.getValue() as string;
              return getOptionNode({
                id: payemtType,
                options: paymentHistoryStatusOptions,
              });
            },
          },
          // 件数
          {
            accessorKey: "count",
            id: "count",
            header: "件数",
            cell: (info) => {
              const count = info.getValue() as number;
              return `${count.toLocaleString()}件`;
            },
          },
          // 総額
          {
            accessorKey: "value",
            id: "value",
            header: "総額",
            size: 100,
            cell: (info) => {
              const totalAmount = info.getValue() as number;
              return `${totalAmount.toLocaleString()}円`;
            },
          },
        ],
      }),
      [],
    );

  return (
    <DataTable
      columns={config.columns}
      data={paymentSummary.data}
      toolbarItems={config.toolbarItems}
      disablePagenation={true}
      disableViewOptions={true}
      onClickRow={(row) => {
        // 表示している期間と取引種別の情報を引き継いで「取引履歴」画面へ遷移する
        const params = new URLSearchParams(searchParams);
        const from = searchParams.get("from");
        if (from) params.set("from", from);
        const to = searchParams.get("to");
        if (to) params.set("to", to);

        params.set("type", row.original.paymentType);
        // 自治体アプリで利用する場合はmerchantIdが存在しないため、merchantIdを指定しない
        const basePath = merchantId
          ? `/merchant/${merchantId}/payment/history`
          : "/provider/payment/history";
        router.push(`${basePath}?${params.toString()}`);
      }}
    />
  );
}
