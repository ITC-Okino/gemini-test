"use client";

import { useRouter } from "next/navigation";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { providerMemberRoleOptions } from "@/core/lib/options/provider-member-role-options";
import { activeOptionsWithNode } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import type { ListProviderMembersType } from "../_service/list-provider-members";

type Props = {
  result: ListProviderMembersType;
  readOnly?: boolean;
};

/**
 * [概要]
 * 自治体メンバーを一覧表示する。
 */
export default function ProviderMemberList({ result }: Props) {
  const router = useRouter();

  // 自治体メンバー一覧の定義
  const config: DataTableConfig<ListProviderMembersType["providerMembers"][0]> =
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
          // 氏名
          {
            accessorKey: "name",
            id: "name",
            header: "氏名",
          },
          // ふりがな
          {
            accessorKey: "nameKana",
            id: "nameKana",
            header: "ふりがな",
          },
          // メールアドレス
          {
            accessorKey: "user.email",
            id: "email",
            header: "メールアドレス",
          },
          // // 権限
          {
            accessorKey: "role",
            id: "role",
            header: "権限",
            maxSize: 80,
            cell: (info) => {
              const role = info.getValue() as string;
              return getOptionName({
                options: providerMemberRoleOptions,
                id: role,
              });
            },
          },
          // ステータス
          {
            accessorKey: "status",
            id: "status",
            header: "ステータス",
            maxSize: 100,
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
      data={result.providerMembers}
      toolbarItems={config.toolbarItems}
      totalCount={result.count}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`./members/${row.original.id}`);
      }}
    />
  );
}
