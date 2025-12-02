"use client";

import type { DataTableConfig } from "@/core/types/data-table";
import type { ActiveStatus } from "@/db";
import { useRouter } from "next/navigation";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { activeOptionsWithNode } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { ListMerchantMembersReturnType } from "../_service/list-merchant-members";

type Props = {
  merchantId: string;
  result: ListMerchantMembersReturnType;
};

// リストの定義
function listConfig(): DataTableConfig<
  ListMerchantMembersReturnType["data"][0]
> {
  return {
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
        accessorKey: "User.email",
        id: "User.email",
        header: "メールアドレス",
      },
      // ステータス
      {
        accessorKey: "status",
        id: "status",
        header: "ステータス",
        minSize: 128,
        cell: (info) => {
          const status = info.getValue() as ActiveStatus;
          const option = activeOptionsWithNode.find((o) => o.id === status);
          return option?.node;
        },
      },
    ],
  };
}

/**
 * [概要]
 * 加盟店のメンバー一覧を表示
 */
export default function MerchantMemberList(props: Props) {
  const { data, count } = props.result;
  const router = useRouter();
  const { columns, toolbarItems } = React.useMemo(() => {
    return listConfig();
  }, []);

  return (
    <DataTable
      columns={columns}
      data={data}
      toolbarItems={toolbarItems}
      totalCount={count}
      onClickRow={(row) => {
        router.push(`./members/${row.original.id}`);
      }}
    />
  );
}
