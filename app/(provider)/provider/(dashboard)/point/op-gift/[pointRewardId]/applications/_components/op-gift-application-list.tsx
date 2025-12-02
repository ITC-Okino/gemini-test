"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import React from "react";
import type { ListOPGiftApplicationsType } from "../_service/list-op-gift-applications";

type Props = {
  data: ListOPGiftApplicationsType["history"];
  totalCount: number;
};

/**
 * [概要]
 * OPギフト申し込み履歴リスト
 *
 * [機能]
 * - 申し込み履歴テーブル表示
 * - キーワード検索
 * - ページネーション
 */
export default function OPGiftApplicationList({ data, totalCount }: Props) {
  // データテーブルの定義
  const config: DataTableConfig<ListOPGiftApplicationsType["history"][number]> =
    React.useMemo(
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
          // 交換有効期限
          {
            accessorKey: "expiresAt",
            header: "交換有効期限",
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
      noDataText="申し込み履歴がありません"
    />
  );
}
