"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import {
  type PointRewardCategory,
  PointRewardCategoryEnum,
} from "@/db/schema/point.enum";
import React from "react";
import type { ListPointRewardNonProductHistoryType } from "../_service/list-point-reward-non-product-history";

type Props = {
  data: ListPointRewardNonProductHistoryType["history"];
  totalCount: number;
  pointRewardCategory: PointRewardCategory;
};

/**
 * [概要]
 * ポイント交換商品で、商品以外の申し込み履歴一覧を表示するコンポーネント
 * 商品以外の場合、出荷実績の代わりに利用実績が表示される。
 */
export default function PointRewardNonProductHistoryList({
  data,
  totalCount,
  pointRewardCategory,
}: Props) {
  // データテーブルの定義
  const config: DataTableConfig<
    ListPointRewardNonProductHistoryType["history"][number]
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
          name: "unused",
          label: "未利用のみ",
          defaultChecked: false,
        },
      ],
      columns:
        pointRewardCategory === PointRewardCategoryEnum.DONATION
          ? [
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
            ]
          : [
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
              // 利用店舗
              {
                accessorKey: "merchantStoreName",
                header: "利用店舗",
                size: 256,
                cell: (info) => {
                  const merchantStoreName = info.getValue() as string;
                  return merchantStoreName ? merchantStoreName : "-";
                },
              },
              // 利用日時
              {
                accessorKey: "usedAt",
                header: "利用日時",
                size: 256,
                cell: (info) => {
                  const usedAt = info.getValue() as Date;
                  return usedAt
                    ? dateFormat(usedAt, "yyyy年M月d日 HH時mm分ss秒")
                    : "-";
                },
              },
              // ステータス
              {
                accessorKey: "used",
                header: "ステータス",
                cell: (info) => {
                  const used = info.getValue() as boolean;
                  if (used) {
                    return "利用済み";
                  }
                  return "未利用";
                },
              },
            ],
    }),
    [pointRewardCategory],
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
