"use client";

import { siteConfig } from "@/app/_config/site-config";
import type { ListPaymentPeriodMerchantSettlementsType } from "@/app/_service/settlement/list-payment-period-merchant-settlements";
import type { SettlementPeriodicDate } from "@/app/_service/settlement/settlement";
import DataTable from "@/core/components/data-table/data-table";
import { Button } from "@/core/components/ui/button";
import { yenDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import {
  settlementStatusOptions,
  settlementTypeOptions,
} from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import ManualPaymentSettlementCheckbox from "./manual-settlement-checkbox";
import ReCreatingPaymentSettlementButton from "./re-creating-payment-settlement-button";

type Props = {
  settlementPeriod: string;
  settlementPeriodicDate: SettlementPeriodicDate;
  settlements: ListPaymentPeriodMerchantSettlementsType["settlements"];
  isLatestPeriodSettlement: boolean; // 最新の精算期間かどうか
  merchantId?: string; // ログインユーザーが加盟店の場合は指定
  canReCreateSettlement?: boolean; // 精算データの再作成を許可するか
  canUpdateManualSettlement?: boolean; // 手動精算フラグの更新を許可するか
};

export default function PaymentPeriodSettlementsByMerchantList({
  settlementPeriod,
  settlementPeriodicDate,
  settlements,
  isLatestPeriodSettlement,
  merchantId,
  canReCreateSettlement,
  canUpdateManualSettlement,
}: Props) {
  const router = useRouter();

  const periodicPaymentCarryoverThreshold = Number(
    siteConfig.provider.settlement.periodicPaymentCarryoverThreshold,
  );

  // データテーブルの定義
  const config: DataTableConfig<
    ListPaymentPeriodMerchantSettlementsType["settlements"][number]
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
          accessorKey: "merchantId",
          header: "加盟店ID",
          minSize: 150,
        },
        // 加盟店名
        {
          accessorKey: "merchantName",
          header: "加盟店名",
          minSize: 150,
        },
        // 精算区分
        {
          accessorKey: "settlementType",
          header: "精算区分",
          minSize: 150,
          cell: (info) => {
            const settlementType = info.getValue() as string;
            const node = getOptionNode({
              options: settlementTypeOptions,
              id: settlementType,
            });
            return node;
          },
        },
        // 精算金額
        {
          accessorKey: "settlementAmount",
          header: "精算金額 税込",
          minSize: 150,
          cell: (info) => {
            return (
              <div className="text-right">
                {yenDisplayFn(info.getValue() as number)}
              </div>
            );
          },
        },
        // ステータス
        {
          accessorKey: "status",
          header: "ステータス",
          minSize: 150,
          cell: (info) => {
            const status = info.getValue() as string;
            return getOptionNode({
              options: settlementStatusOptions,
              id: status,
            });
          },
        },
        // 証憑
        {
          accessorKey: "invoice",
          header: "証憑",
          maxSize: 150,
          cell: (info) => {
            // 支払い通知書 or 請求書のURL
            const url = `/invoice/${info.row.original.id}`;
            const settlementType = info.row.original.settlementType;
            // 支払い通知書 or 請求書が無効な場合はボタンを無効化
            const disabled =
              (settlementType === "PAYMENT" &&
                info.row.original.settlementAmount <
                  periodicPaymentCarryoverThreshold) ||
              (settlementType === "BILLING" &&
                info.row.original.settlementAmount <= 0);
            return (
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
                disabled={disabled}
                onClick={() => {
                  // 別タブで開く
                  window.open(url, "_blank");
                }}
              >
                {settlementType === "PAYMENT" ? "支払い通知書" : "請求書"}
                <ExternalLink className="size-4" />
              </Button>
            );
          },
        },
        // 手動精算フラグ
        {
          accessorKey: "isManual",
          header: "手動精算済み",
          maxSize: 100,
          // biome-ignore lint/suspicious/noExplicitAny: 引数
          cell: (info: any) => {
            const data = info.row.original;
            return (
              <ManualPaymentSettlementCheckbox
                settlementId={data.id}
                isManual={data.isManual}
                disabled={
                  !canUpdateManualSettlement || !isLatestPeriodSettlement
                }
              />
            );
          },
        },
        // 再作成が許可されている場合はアクションを表示
        ...(canReCreateSettlement
          ? [
              {
                accessorKey: "actions",
                header: "アクション",
                maxSize: 150,
                // biome-ignore lint/suspicious/noExplicitAny: 引数
                cell: (info: any) => {
                  // 表示時のデータ
                  const data = info.row.original;
                  return (
                    <ReCreatingPaymentSettlementButton
                      isLatest={isLatestPeriodSettlement}
                      merchantId={data.merchantId}
                      status={data.status}
                      periodicDate={settlementPeriodicDate}
                    />
                  );
                },
              },
            ]
          : []),
      ],
    }),
    [
      isLatestPeriodSettlement,
      settlementPeriodicDate,
      periodicPaymentCarryoverThreshold,
      canReCreateSettlement,
      canUpdateManualSettlement,
    ],
  );

  return (
    <DataTable
      columns={config.columns}
      data={settlements}
      toolbarItems={config.toolbarItems}
      noDataText="精算データが登録されていません"
      disablePagenation
      onClickRow={(row) => {
        router.push(
          merchantId
            ? `/merchant/${merchantId}/settlement/${settlementPeriod}/merchant`
            : `/provider/settlement/${settlementPeriod}/merchants/${row.original.merchantId}`,
        );
      }}
    />
  );
}
