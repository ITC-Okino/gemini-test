"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import {
  paymentMethodTypeOptions,
  paymentTypeOptions,
} from "@/core/lib/options/payment-options";
import { paymentStatusOptions } from "@/core/lib/options/payment-status-options";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListTransactionStatusType } from "../_service/list-transaction-status";

type Props = {
  data: ListTransactionStatusType;
  totalCount?: number;
};

// 日時のフォーマット
const formatDateTime = (date: Date) => {
  return dateFormat(date, "yyyy年M月d日 HH:mm:ss");
};

// リストの定義
function listConfig(): DataTableConfig<ListTransactionStatusType[0]> {
  return {
    toolbarItems: [
      // キーワード検索
      {
        type: "search",
        name: "search",
        placeholder: "支払い注文ID、自治体端末ID、店舗端末IDで検索",
      },
      // 取引種別で絞り込み
      {
        type: "faceted",
        name: "type",
        options: paymentTypeOptions,
        title: "取引の種類",
      },
      // ステータスで絞り込み
      {
        type: "faceted",
        name: "status",
        options: paymentStatusOptions,
        title: "ステータス",
      },
      // 未確認のみ
      {
        type: "checkbox",
        name: "unconfirmed",
        defaultChecked: true,
        label: "未確認のみ",
      },
      // タイムアウト
      {
        type: "checkbox",
        name: "timeout",
        defaultChecked: false,
        label: "タイムアウト",
      },
    ],
    columns: [
      // 取引日時
      {
        accessorKey: "tranAt",
        id: "tranAt",
        header: "取引日時",
        size: 240,
        cell: (info) => formatDateTime(info.getValue() as Date),
      },
      // 取引種別
      {
        accessorKey: "type",
        id: "type",
        header: "取引種別",
        size: 200,
        cell: (info) =>
          getOptionName({
            options: paymentTypeOptions,
            id: info.getValue() as string,
          }),
      },
      // 決済方法
      {
        accessorKey: "methodType",
        id: "methodType",
        header: "決済方法",
        size: 200,
        cell: (info) =>
          info.getValue()
            ? getOptionName({
                options: paymentMethodTypeOptions,
                id: info.getValue() as string,
              })
            : "-",
      },
      // ステータス
      {
        accessorKey: "status",
        id: "status",
        header: "ステータス",
        size: 200,
        cell: (info) =>
          getOptionNode({
            options: paymentStatusOptions,
            id: info.getValue() as string,
          }),
      },
      // 金額
      {
        accessorKey: "price",
        id: "price",
        header: "金額",
        cell: (info) => (
          <div className="text-end">
            {numberDisplayFn(info.getValue() as number)}
          </div>
        ),
      },
      // 支払い注文ID
      {
        accessorKey: "paymentOrderId",
        id: "paymentOrderId",
        header: "支払い注文ID",
        size: 200,
      },
      // 取引後の金額残高
      {
        accessorKey: "valueBalance",
        id: "valueBalance",
        header: "金額残高",
        cell: (info) => (
          <div className="text-end">
            {info.getValue() ? numberDisplayFn(info.getValue() as number) : "-"}
          </div>
        ),
      },
      // 取引後のポイント残高
      {
        accessorKey: "pointBalance",
        id: "pointBalance",
        header: "ポイント残高",
        cell: (info) => (
          <div className="text-end">
            {info.getValue() ? numberDisplayFn(info.getValue() as number) : "-"}
          </div>
        ),
      },
      // 自治体端末ID
      {
        accessorKey: "providerTerminalId",
        id: "providerTerminalId",
        header: "自治体端末ID",
        size: 200,
        cell: (info) => info.getValue() ?? "-",
      },
      // 店舗端末ID
      {
        accessorKey: "merchantStoreTerminalId",
        id: "merchantStoreTerminalId",
        header: "店舗端末ID",
        size: 200,
        cell: (info) => info.getValue() ?? "-",
      },
      // キャンセル対象ID
      {
        accessorKey: "referencePaymentId",
        id: "referencePaymentId",
        header: "キャンセル対象ID",
        size: 200,
        cell: (info) => info.getValue() ?? "-",
      },
      // タイムアウト日時
      {
        accessorKey: "timeoutAt",
        id: "timeoutAt",
        header: "タイムアウト日時",
        size: 240,
        cell: (info) =>
          info.getValue() ? formatDateTime(info.getValue() as Date) : "-",
      },
      // マニュアル確認
      {
        accessorKey: "manualConfirmed",
        id: "manualConfirmed",
        header: "マニュアル確認",
        size: 150,
        cell: (info) => (info.getValue() ? "確認済み" : "未確認"),
      },
      // マニュアル確認日時
      {
        accessorKey: "manualConfirmedAt",
        id: "manualConfirmedAt",
        header: "マニュアル確認日時",
        size: 200,
        cell: (info) =>
          info.getValue() ? formatDateTime(info.getValue() as Date) : "-",
      },
    ],
  };
}

/**
 * [概要]
 * 購入ステータスの一覧表示
 */
export default function TransactionList(props: Props) {
  const data = props.data;
  const router = useRouter();

  const { columns, toolbarItems } = React.useMemo(() => {
    return listConfig();
  }, []);

  return (
    <DataTable
      columns={columns}
      data={data}
      disableViewOptions={true}
      toolbarItems={toolbarItems}
      totalCount={props.totalCount}
      onClickRow={(row) => {
        if (row.original.id) {
          router.push(`/provider/monitoring/${row.original.id}`);
        }
      }}
    />
  );
}
