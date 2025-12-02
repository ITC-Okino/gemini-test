"use client";

import { useRouter } from "next/navigation";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { userAccountAddressWithZipDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { userActiveOptionsWithNode } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import type { ListManualPointUsersType } from "../_service/list-manual-point-users";

type Props = {
  data: ListManualPointUsersType;
  hasSearched?: boolean;
};

/**
 * [概要]
 * ポイント手動付与対象ユーザーを一覧表示する。
 */
export default function ManualPointUserList({ data, hasSearched }: Props) {
  const router = useRouter();

  // 自治体メンバー一覧の定義
  const config: DataTableConfig<ListManualPointUsersType[number]> =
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
            accessorKey: "id",
            id: "id",
            header: "ユーザーID",
          },
          // 氏名
          {
            accessorKey: "name",
            id: "name",
            header: "氏名",
          },
          // 電話番号
          {
            accessorKey: "tel",
            id: "tel",
            header: "電話番号",
          },
          // ふりがな
          {
            accessorKey: "kana",
            id: "kana",
            header: "ふりがな",
          },
          // メールアドレス
          {
            accessorKey: "user.email",
            id: "email",
            header: "メールアドレス",
          },
          // 住所
          {
            accessorKey: "address",
            id: "address",
            header: "住所",
            minSize: 300,
            cell: ({ row }) => {
              return userAccountAddressWithZipDisplayFn({
                zip: row.original.zip,
                prefecture: row.original.prefecture,
                city: row.original.city,
                address1: row.original.address1,
              });
            },
          },
          // ステータス
          {
            accessorKey: "status",
            id: "status",
            header: "ステータス",
            maxSize: 150,
            cell: (info) => {
              const status = info.getValue() as string;
              return getOptionNode({
                id: status,
                options: userActiveOptionsWithNode,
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
      toolbarItems={config.toolbarItems}
      showSearchButton={true}
      disableTable={!hasSearched} // 一度も検索していない場合はテーブルを表示しない
      disablePagenation
      noDataText="該当するユーザー情報がありません"
      onClickRow={(row) => {
        // ポイント付与画面へ遷移
        router.push(`./manual/${row.original.id}`);
      }}
      disableViewOptions={!hasSearched}
    />
  );
}
