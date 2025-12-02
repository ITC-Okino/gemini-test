"use client";

import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import {
  telDisplayFn,
  userAccountAddressWithZipDisplayFn,
} from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import {
  activeOptionsWithNode,
  merchantStorePublishStatusOptions,
} from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { ListMerchantStoresType } from "../../../../_service/list-merchant-stores";

type Props = {
  result: ListMerchantStoresType;
};

/**
 * [概要]
 * 加盟店の店舗を一覧表示する。
 */
export default function MerchantStoreList({ result }: Props) {
  const router = useRouter();

  // 店舗一覧の定義
  const config: DataTableConfig<ListMerchantStoresType["data"][0]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          // キーワード検索
          {
            type: "search",
            name: "search",
            placeholder: placeholders.keywordSearch,
          },
          {
            type: "checkbox",
            name: "active",
            label: "有効のみ",
            defaultChecked: true,
          },
        ],
        columns: [
          // 店舗名
          {
            accessorKey: "name",
            id: "name",
            header: "店舗名",
          },
          // ジャンル
          {
            accessorKey: "genre",
            id: "genre",
            header: "店舗ジャンル",
            cell: (info) => {
              const genre = info.getValue() as string;
              return getOptionName({
                id: genre,
                options: merchantStoreGenreOptions,
              });
            },
          },
          // 住所
          {
            accessorKey: "address",
            id: "address",
            header: "住所",
            minSize: 300,
            cell: ({ row }) =>
              userAccountAddressWithZipDisplayFn({
                zip: row.original.zip,
                prefecture: row.original.prefecture,
                city: row.original.city,
                address1: row.original.address1,
              }),
          },
          // 電話番号
          {
            accessorKey: "tel",
            id: "tel",
            header: "電話番号",
            cell: ({ row }) => telDisplayFn(row.original.tel),
          },
          // 端末ID
          {
            accessorKey: "terminalId",
            id: "terminalId",
            header: "端末ID",
          },
          // 公開ステータス
          {
            accessorKey: "published",
            id: "published",
            header: "公開ステータス",
            cell: (info) => {
              const published = info.getValue() as boolean;
              return getOptionNode({
                id: published ? "true" : "false",
                options: merchantStorePublishStatusOptions,
              });
            },
          },
          // ステータス
          {
            accessorKey: "status",
            id: "status",
            header: "ステータス",
            cell: (info) => {
              const status = info.getValue() as string;
              return getOptionNode({
                id: status,
                options: activeOptionsWithNode,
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
      data={result.data}
      toolbarItems={config.toolbarItems}
      totalCount={result.count}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`./stores/${row.original.id}`);
      }}
    />
  );
}
