"use client";

import React from "react";

import type { ListPointHistoriesType } from "@/app/_service/payment/history/list-point-histories";
import DataTable from "@/core/components/data-table/data-table";
import {
  dateTimeDisplayJpWithSecondFn,
  pointDisplayFn,
} from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { userPaymentHistoryPointCategoryOptions } from "@/core/lib/options/payment-history-type-options";
import { userPaymentHistoryPointStatusOptions } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { PaymentTypeEnum } from "@/db/schema/payment.enum";
import { useRouter } from "next/navigation";

type Props = {
  result: ListPointHistoriesType;
};

/**
 * [概要]
 * 利用者に紐づくポイント関連の取引履歴を一覧表示する。
 */
export default function UserPaymentPointHistory({ result }: Props) {
  const router = useRouter();

  // 取引履歴一覧の定義
  const config: DataTableConfig<ListPointHistoriesType["payments"][0]> =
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
            title: "区分",
            options: userPaymentHistoryPointCategoryOptions,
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
          // 店舗名/商品名
          {
            accessorKey: "merchantStoreName",
            id: "storeName",
            header: "店舗名／商品名",
            cell: (info) => {
              const row = info.row.original;
              return row.merchantStoreId
                ? row.merchantStoreName
                : row.pointRewardName;
            },
          },
          // 区分
          {
            accessorKey: "type",
            id: "type",
            header: "区分",
            size: 100,
            cell: (info) => {
              const type = info.getValue() as string;
              return getOptionNode({
                id: type,
                options: userPaymentHistoryPointStatusOptions,
              });
            },
          },
          // ポイント
          {
            accessorKey: "point",
            id: "point",
            header: "ポイント",
            size: 100,
            cell: (info) => {
              // 返金の場合 "-" を表示する
              const amount = info.getValue() as number;
              const type = info.row.original.type as string;
              const prefix = type === PaymentTypeEnum.RETURN ? "-" : "";
              return (
                // 右寄せにする
                <div className="flex justify-end">
                  {`${prefix}${pointDisplayFn(amount)}`}
                </div>
              );
            },
          },
        ],
      }),
      [],
    );

  return (
    <div className="overflow-x-auto">
      <DataTable
        columns={config.columns}
        disableViewOptions={false}
        data={result.payments}
        noDataText="取引履歴はありません"
        toolbarItems={config.toolbarItems}
        totalCount={result.count}
        onClickRow={(row) => {
          // 取引履歴の詳細画面に遷移する
          router.push(`/provider/payment/history/${row.original.id}`);
        }}
      />
    </div>
  );
}
