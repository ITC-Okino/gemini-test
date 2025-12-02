"use client";

import type { ListPaymentDailyMerchantSettlementsType } from "@/app/_service/settlement/list-payment-daily-merchant-settlements";
import type { ListPaymentDailyMerchantStoreSettlementsType } from "@/app/_service/settlement/list-payment-daily-merchant-store-settlements";
import DataTable from "@/core/components/data-table/data-table";
import { DateTime, dateFormat } from "@/core/lib/date";
import { yenDisplayFn } from "@/core/lib/display-fn";
import type { DataTableConfig } from "@/core/types/data-table";
import React from "react";

type Props = {
  data:
    | ListPaymentDailyMerchantSettlementsType["settlementItems"]
    | ListPaymentDailyMerchantStoreSettlementsType["settlementItems"];
};

/**
 * [概要]
 * 日別精算レポート
 *
 * [詳細]
 * 加盟店または店舗の日別精算データの一覧表示コンポーネント
 */
export default function PaymentDailySettlementList({ data }: Props) {
  // データテーブルの定義
  const config: DataTableConfig<
    | ListPaymentDailyMerchantSettlementsType["settlementItems"][number]
    | ListPaymentDailyMerchantStoreSettlementsType["settlementItems"][number]
  > = React.useMemo(
    () => ({
      toolbarItems: [],
      columns: [
        {
          accessorKey: "settlementDate",
          header: "日付",
          minSize: 150,
          cell: (info) => {
            const date = info.getValue() as string;
            return dateFormat(
              DateTime.fromFormat(date, "yyyyMMdd").toJSDate(),
              "yyyy年M月d日",
            );
          },
        },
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
        // ポイント交換商品（表示型）利用金額 消費税
        {
          accessorKey: "pointRewardUsageConsumptionTax",
          header: "ポイント交換商品（表示型）利用金額 消費税",
          minSize: 180,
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
    <div className="relative grid">
      <div className="absolute top-0 left-0 font-semibold text-xl">
        日別精算レポート
      </div>
      <DataTable
        columns={config.columns}
        data={data}
        toolbarItems={config.toolbarItems}
        noDataText="精算データが登録されていません"
        disablePagenation
        stickyFirstColumn
      />
    </div>
  );
}
