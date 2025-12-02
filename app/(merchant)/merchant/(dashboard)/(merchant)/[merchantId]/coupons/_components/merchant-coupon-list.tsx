"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { merchantCouponTypeOptions } from "@/core/lib/options/coupon-options";
import { couponStatusOptions } from "@/core/lib/options/coupon-options";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListMerchantCouponsType } from "../_service/list-merchant-coupons";

type Props = {
  data: ListMerchantCouponsType["coupons"];
  totalCount: number;
  merchantId: string;
};

/**
 * [概要]
 * クーポン一覧
 */
export default function MerchantCouponList({ data, totalCount }: Props) {
  const router = useRouter();

  const config: DataTableConfig<ListMerchantCouponsType["coupons"][number]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          // 検索
          {
            type: "search",
            name: "search",
            placeholder: placeholders.couponNameSearch,
          },
          // クーポン種別
          {
            type: "faceted",
            name: "type",
            title: "クーポン種別",
            options: merchantCouponTypeOptions,
          },
          // ステータス
          {
            type: "faceted",
            name: "status",
            title: "ステータス",
            options: couponStatusOptions,
          },
        ],
        columns: [
          // クーポン名
          {
            accessorKey: "name",
            header: "クーポン名",
            size: 256,
          },
          // クーポン種別
          {
            accessorKey: "type",
            header: "クーポン種別",
            size: 128,
            cell: (info) => {
              return getOptionNode({
                options: merchantCouponTypeOptions,
                id: info.getValue() as string,
              });
            },
          },
          // 対象店舗
          {
            accessorKey: "merchantStoreName",
            header: "対象店舗",
            size: 128,
          },
          // 期限
          {
            accessorKey: "expiresAt",
            header: "期限",
            cell: (info) => {
              return dateFormat(
                info.getValue() as Date,
                "yyyy年M月d日 HH時mm分",
              );
            },
          },
          // ステータス
          {
            accessorKey: "status",
            header: "ステータス",
            size: 128,
            cell: (info) => {
              return getOptionNode({
                options: couponStatusOptions,
                id: info.getValue() as string,
              });
            },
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
      noDataText="クーポンが登録されていません"
      onClickRow={(row) => {
        router.push(`./coupons/${row.original.id}`);
      }}
    />
  );
}
