"use client";

import DataTable from "@/core/components/data-table/data-table";
import { userAccountAddressWithZipDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { userActiveOptionsWithNode } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListUserAccountsType } from "../_service/list-user-accounts";

type Props = {
  result: ListUserAccountsType;
};

/**
 * [概要]
 * 自治体に所属する利用者の一覧を表示する。
 */
export default function UserAccountList({ result }: Props) {
  const router = useRouter();

  // 自治体に所属する利用者の一覧の定義
  const config: DataTableConfig<ListUserAccountsType["userAccounts"][0]> =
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
            label: "利用中のみ",
            defaultChecked: true,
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
          // ふりがな
          {
            accessorKey: "kana",
            id: "kana",
            header: "ふりがな",
          },
          // 電話番号
          {
            accessorKey: "tel",
            id: "tel",
            header: "電話番号",
          },
          // メールアドレス
          {
            accessorKey: "user.email",
            id: "email",
            header: "メールアドレス",
          },
          // 市区町村
          {
            accessorKey: "city",
            id: "city",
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
      data={result.userAccounts}
      toolbarItems={config.toolbarItems}
      totalCount={result.count}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`./users/${row.original.id}`);
      }}
    />
  );
}
