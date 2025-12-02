"use client";

import { useRouter } from "next/navigation";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import {
  dateTimeDisplayJpWithSecondFn,
  yenDisplayFn,
} from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { paymentHistoryTypeOptions } from "@/core/lib/options/payment-history-type-options";
import { paymentHistoryStatusOptions } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { PaymentTypeEnum } from "@/db/schema/payment.enum";
import type { ListPaymentHistoriesType } from "../../../_service/payment/history/list-payment-histories";

type Props = {
  result: ListPaymentHistoriesType;
};

/**
 * [概要]
 * 取引履歴を一覧表示する。
 */
export default function PaymentHistoryList({ result }: Props) {
  const router = useRouter();

  // 取引履歴一覧の定義
  const config: DataTableConfig<ListPaymentHistoriesType["payments"][0]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          // キーワード検索
          {
            type: "search",
            name: "search",
            placeholder: placeholders.keywordSearch,
          },
          // 取引種別フィルター
          {
            type: "faceted",
            name: "type",
            title: "取引種別",
            options: paymentHistoryTypeOptions,
            multiple: true,
            queryType: "array",
          },
        ],
        columns: [
          // 取引日時
          {
            accessorKey: "tranAt",
            id: "tranAt",
            header: "取引日時",
            size: 256,
            cell: (info) => {
              const date = info.getValue() as Date;
              return dateTimeDisplayJpWithSecondFn(date);
            },
          },
          // 取引番号
          {
            accessorKey: "paymentOrderId",
            id: "paymentOrderId",
            header: "取引番号",
          },
          // 加盟店ID
          {
            accessorKey: "merchantCustomId",
            id: "merchantCustomId",
            header: "加盟店ID",
          },
          // 加盟店名
          {
            accessorKey: "merchantName",
            id: "merchantName",
            header: "加盟店名",
          },
          // 店舗
          {
            accessorKey: "merchantStoreName",
            id: "storeName",
            header: "店舗",
          },
          // 取引種別
          {
            accessorKey: "type",
            id: "type",
            header: "取引種別",
            cell: (info) => {
              const type = info.getValue() as string;
              return getOptionNode({
                id: type,
                options: paymentHistoryStatusOptions,
              });
            },
          },
          // 金額
          {
            accessorKey: "price",
            id: "price",
            header: "金額",
            size: 128,
            cell: (info) => {
              // 返金の場合 "-" を表示する
              const amount = info.getValue() as number;
              const type = info.row.original.type as string;
              const prefix = type === PaymentTypeEnum.RETURN ? "-" : "";
              return (
                // 右寄せにする
                <div className="flex justify-end">
                  {`${prefix}${yenDisplayFn(amount)}`}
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
      disableViewOptions={false}
      data={result.payments}
      noDataText="取引履歴はありません"
      toolbarItems={config.toolbarItems}
      totalCount={result.count}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`./history/${row.original.id}`);
      }}
    />
  );
}
