"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { userAccountAddressWithZipDisplayFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import React from "react";
import type { ListPointRewardProductHistoryType } from "../_service/list-point-reward-product-history";
import PointRewardShipButton from "./point-reward-ship-button";

type Props = {
  data: ListPointRewardProductHistoryType["history"];
  totalCount: number;
  readonly?: boolean;
};

/**
 * [概要]
 * ポイント交換商品申し込み履歴一覧を表示するコンポーネント
 * ポイント交換商品種別が商品の場合のみ表示。発送履歴が表示される。
 */
export default function PointRewardProductHistoryList({
  data,
  totalCount,
  readonly,
}: Props) {
  // データテーブルの定義
  const config: DataTableConfig<
    ListPointRewardProductHistoryType["history"][number]
  > = React.useMemo(
    () => ({
      toolbarItems: [
        // キーワード検索
        {
          type: "search",
          name: "search",
          placeholder: placeholders.keywordSearch,
        },
        // 未発送のみ
        {
          type: "checkbox",
          name: "unshipped",
          label: "未発送のみ",
          defaultChecked: false,
        },
      ],
      columns: [
        // ユーザーID
        {
          accessorKey: "userId",
          header: "ユーザーID",
          size: 128,
        },
        // 氏名
        {
          accessorKey: "userName",
          header: "氏名",
          size: 128,
        },
        // 申し込み日時
        {
          accessorKey: "tranAt",
          header: "申し込み日時",
          size: 256,
          cell: (info) => {
            return dateFormat(
              info.getValue() as Date,
              "yyyy年M月d日 HH時mm分ss秒",
            );
          },
        },
        // 申し込み番号
        {
          accessorKey: "paymentOrderId",
          header: "申し込み番号",
          size: 256,
        },
        // 発送先
        {
          accessorKey: "address",
          header: "発送先",
          size: 256,
          cell: (info) => {
            const row = info.row.original;
            if (row.zip && row.prefecture && row.city && row.address1) {
              return userAccountAddressWithZipDisplayFn({
                zip: row.zip,
                prefecture: row.prefecture,
                city: row.city,
                address1: row.address1,
              });
            }
            return null;
          },
        },
        // ステータス
        {
          accessorKey: "shipped",
          header: "ステータス",
          size: 192,
          cell: (info) => {
            const shipped = info.getValue() as boolean;
            const shipmentId = info.row.original.shipmentId;
            return (
              <PointRewardShipButton
                id={shipmentId}
                shipped={shipped}
                hiddenStatusChanger={readonly}
              />
            );
          },
        },
      ],
    }),
    [readonly],
  );

  return (
    <DataTable
      columns={config.columns}
      data={data}
      totalCount={totalCount}
      toolbarItems={config.toolbarItems}
      noDataText="申し込み履歴がありません"
    />
  );
}
