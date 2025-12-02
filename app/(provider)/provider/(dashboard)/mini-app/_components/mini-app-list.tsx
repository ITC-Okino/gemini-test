"use client";

import DataTable from "@/core/components/data-table/data-table";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { activeOptionsWithNode } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListMiniAppsResponse } from "../_service/list-mini-apps";

type Props = {
  result: ListMiniAppsResponse;
};

/**
 * [概要]
 * ミニアプリを一覧表示する。
 */
export default function MiniAppList({ result }: Props) {
  const router = useRouter();
  // ミニアプリ一覧の定義
  const config: DataTableConfig<ListMiniAppsResponse[number]> = React.useMemo(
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
        // ミニアプリ名
        {
          accessorKey: "name",
          id: "name",
          header: "ミニアプリ名",
        },
        // クライアントID
        {
          accessorKey: "clientId",
          id: "clientId",
          header: "クライアントID",
          cell: ({ row }) => (
            <code className="text-xs">{row.original.clientId}</code>
          ),
        },
        // リダイレクトURL
        {
          accessorKey: "redirectURLs",
          id: "redirectURLs",
          header: "リダイレクトURL",
          cell: ({ row }) => (
            <div className="space-y-1">
              {row.original.redirectURLs.map((url) => (
                <div key={url} className="text-xs">
                  {url}
                </div>
              ))}
            </div>
          ),
        },
        // ステータス
        {
          accessorKey: "disabled",
          id: "disabled",
          header: "ステータス",
          cell: ({ row }) => {
            const status = row.original.disabled
              ? ActiveStatusEnum.INACTIVE
              : ActiveStatusEnum.ACTIVE;
            return getOptionNode({
              options: activeOptionsWithNode,
              id: status,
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
      data={result}
      toolbarItems={config.toolbarItems}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`./mini-app/${row.original.id}`);
      }}
      disablePagenation
    />
  );
}
