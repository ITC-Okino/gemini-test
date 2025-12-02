"use client";

import { useRouter } from "next/navigation";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import type { ListProviderDivisionsType } from "../_service/list-provider-divisions";

type Props = {
  result: ListProviderDivisionsType;
};

/**
 * [概要]
 * プロバイダーの部門を一覧表示する。
 */
export default function ProviderDivisionList({ result }: Props) {
  const router = useRouter();

  // プロバイダー部門一覧の定義
  const config: DataTableConfig<ListProviderDivisionsType[number]> =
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
          // 部門ID
          {
            accessorKey: "customId",
            id: "customId",
            header: "部門ID",
          },
          // 部門名
          {
            accessorKey: "name",
            id: "name",
            header: "部門名",
          },
        ],
      }),
      [],
    );

  return (
    <DataTable
      columns={config.columns}
      data={result}
      toolbarItems={config.toolbarItems}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`./divisions/${row.original.id}`);
      }}
      disablePagenation
    />
  );
}
