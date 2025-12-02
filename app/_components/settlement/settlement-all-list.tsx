"use client";

import type { ListPaymentDailyMerchantSettlementsType } from "@/app/_service/settlement/list-payment-daily-merchant-settlements";
import type { ListPaymentDailyMerchantStoreSettlementsType } from "@/app/_service/settlement/list-payment-daily-merchant-store-settlements";
import DataTable from "@/core/components/data-table/data-table";
import { yenDisplayFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import type {
  DataTableConfig,
  DataTableToolbarItems,
} from "@/core/types/data-table";
import React from "react";

type Props = {
  data:
    | ListPaymentDailyMerchantSettlementsType["paymentPeriodicMerchantSettlement"][]
    | ListPaymentDailyMerchantStoreSettlementsType["paymentPeriodicMerchantStoreSettlement"][];
  showSearchToolbar?: boolean; // キーワード検索ツールバーの表示有無
};

/**
 * 期別精算レポート
 */
export default function SettlementAllList({ data, showSearchToolbar }: Props) {
  const toolbarItems: DataTableToolbarItems = showSearchToolbar
    ? [
        {
          type: "search",
          name: "search",
          placeholder: placeholders.keywordSearch,
        },
      ]
    : [];

  // データテーブルの定義
  const config: DataTableConfig<
    | ListPaymentDailyMerchantSettlementsType["paymentPeriodicMerchantSettlement"]
    | ListPaymentDailyMerchantStoreSettlementsType["paymentPeriodicMerchantStoreSettlement"]
  > = React.useMemo(
    () => ({
      toolbarItems: toolbarItems,
      columns: [
        // チャージ金額
        {
          accessorKey: "chargeAmount",
          header: "チャージ金額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // チャージ手数料
        {
          accessorKey: "chargeFee",
          header: "チャージ手数料",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // チャージ手数料/消費税
        {
          accessorKey: "chargeFeeConsumptionTax",
          header: "チャージ手数料/消費税",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // チャージ取消金額
        {
          accessorKey: "chargeCancelAmount",
          header: "チャージ取消金額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // チャージ取消手数料
        {
          accessorKey: "chargeCancelFee",
          header: "チャージ取消手数料",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // チャージ取消手数料/消費税
        {
          accessorKey: "chargeCancelFeeConsumptionTax",
          header: "チャージ取消手数料/消費税",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // 決済金額
        {
          accessorKey: "paymentAmount",
          header: "決済金額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // 決済手数料
        {
          accessorKey: "paymentFee",
          header: "決済手数料",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // 決済手数料/消費税
        {
          accessorKey: "paymentFeeConsumptionTax",
          header: "決済手数料/消費税",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // 決済取消金額
        {
          accessorKey: "paymentCancelAmount",
          header: "決済取消金額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // 決済取消手数料
        {
          accessorKey: "paymentCancelFee",
          header: "決済取消手数料",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // 決済取消手数料/消費税
        {
          accessorKey: "paymentCancelFeeConsumptionTax",
          header: "決済取消手数料/消費税",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // ポイント決済金額
        {
          accessorKey: "pointPaymentAmount",
          header: "ポイント決済金額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // ポイント決済手数料
        {
          accessorKey: "pointPaymentFee",
          header: "ポイント決済手数料",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // ポイント決済取消金額
        {
          accessorKey: "pointPaymentCancelAmount",
          header: "ポイント決済取消金額",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // ポイント決済取消手数料
        {
          accessorKey: "pointPaymentCancelFee",
          header: "ポイント決済取消手数料",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // ポイント交換商品（表示型）発行件数
        {
          accessorKey: "pointRewardIssueCount",
          header: "ポイント交換商品（表示型）発行件数",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">{info.getValue() as number}</div>
            );
          },
        },
        // ポイント交換商品（表示型）利用件数
        {
          accessorKey: "pointRewardUsageCount",
          header: "ポイント交換商品（表示型）利用件数",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">{info.getValue() as number}</div>
            );
          },
        },
        // ポイント交換商品（表示型）利用金額
        {
          accessorKey: "pointRewardUsageAmount",
          header: "ポイント交換商品（表示型）利用金額",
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
    [toolbarItems],
  );
  return (
    <DataTable
      columns={config.columns}
      data={data}
      toolbarItems={config.toolbarItems}
      noDataText="精算データが登録されていません"
      disablePagenation
    />
  );
}
