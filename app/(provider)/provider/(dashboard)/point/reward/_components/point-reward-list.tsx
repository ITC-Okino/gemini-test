"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { pointRewardCategoryOptions } from "@/core/lib/options/point-options";
import { providerPointRewardStatusOptions } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListPointRewardsType } from "../_service/list-point-rewards";
import { getPointRewardIssuer } from "../utils/get-point-reward-issuer";

type Props = {
  data: ListPointRewardsType["pointRewards"];
  totalCount: number;
  publisherOptions: {
    id: string;
    name: string;
  }[]; // 発行元フィルターのオプション
};

/**
 * [概要]
 * ポイント交換商品一覧を表示するコンポーネント
 */
export default function PointRewardList({
  data,
  totalCount,
  publisherOptions,
}: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListPointRewardsType["pointRewards"][number]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          // キーワード検索
          {
            type: "search",
            name: "search",
            placeholder: placeholders.keywordSearch,
          },
          // 商品種別
          {
            type: "faceted",
            name: "category",
            title: "商品種別",
            options: pointRewardCategoryOptions,
          },
          // ステータス
          {
            type: "faceted",
            name: "status",
            title: "ステータス",
            options: providerPointRewardStatusOptions,
          },
          // 発行元
          {
            type: "faceted",
            name: "publisher",
            title: "発行元",
            options: publisherOptions,
            multiple: true,
            queryType: "array",
          },
        ],
        columns: [
          // 商品名
          {
            accessorKey: "name",
            header: "商品名",
            size: 256,
          },
          // 発行元
          {
            accessorKey: "publisher",
            header: "発行元",
            size: 128,
            cell: (info) => {
              // 作成加盟店が存在する場合は作成加盟店名を返す
              const createdMerchantName = publisherOptions.find(
                (option) => option.id === info.row.original.createdByMerchantId,
              )?.name;

              // 発行元を取得
              const issuer = getPointRewardIssuer({
                isCreatedMerchant: !!createdMerchantName,
                merchantName: createdMerchantName,
                providerDivisionName: info.row.original.providerDivision?.name,
              });

              return <div>{issuer}</div>;
            },
          },
          // 商品種別
          {
            accessorKey: "category",
            header: "商品種別",
            size: 128,
            cell: (info) => {
              return getOptionNode({
                options: pointRewardCategoryOptions,
                id: info.getValue() as string,
              });
            },
          },
          // 対象加盟店
          {
            accessorKey: "merchantName",
            header: "対象加盟店",
            size: 160,
            cell: (info) => {
              const merchantName = info.getValue() as string;
              return <div>{merchantName ? merchantName : "-"}</div>;
            },
          },
          // 利用できる店舗
          {
            accessorKey: "merchantStoreName",
            header: "利用できる店舗",
            size: 160,
            cell: (info) => {
              const merchantStoreName = info.getValue() as string;
              const category = info.row.original.category;

              // 店舗名が指定されている場合はそれを表示
              if (merchantStoreName) {
                return <div>{merchantStoreName}</div>;
              }

              // 商品種別がクーポンまたは体験の場合は「すべての店舗」を表示
              if (category === "COUPON" || category === "EXPERIENCE") {
                return <div>すべての店舗</div>;
              }

              // 商品種別がその他の場合は「-」を表示
              return <div>-</div>;
            },
          },
          // 上限数
          {
            accessorKey: "limitCount",
            header: "上限数",
            size: 128,
            cell: (info) => {
              const value = info.getValue() as number | null;
              return <div>{value ? numberDisplayFn(value) : "無制限"}</div>;
            },
          },
          // 申込件数
          {
            accessorKey: "exchangeCount",
            header: "申込件数",
            size: 128,
            cell: (info) => {
              return <div>{numberDisplayFn(info.getValue() as number)}</div>;
            },
          },
          // 交換終了日
          {
            accessorKey: "rewardEndAt",
            header: "交換終了日",
            cell: (info) => {
              return dateFormat(info.getValue() as Date, "yyyy年M月d日");
            },
          },
          // ステータス
          {
            accessorKey: "status",
            header: "ステータス",
            cell: (info) => {
              return getOptionNode({
                options: providerPointRewardStatusOptions,
                id: info.getValue() as string,
              });
            },
          },
        ],
      }),
      [publisherOptions],
    );

  return (
    <DataTable
      columns={config.columns}
      data={data}
      totalCount={totalCount}
      toolbarItems={config.toolbarItems}
      noDataText="ポイント交換商品が登録されていません"
      onClickRow={(row) => {
        router.push(`./reward/${row.original.id}`);
      }}
    />
  );
}
