"use client";

import DataTable from "@/core/components/data-table/data-table";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListContentsLocalCategoriesType } from "../_service/list-contents-local-categories";

type Props = {
  data: ListContentsLocalCategoriesType;
};

/**
 * [概要]
 * 地域情報カテゴリ一覧を表示するコンポーネント
 */
export function ContentsLocalCategoryList({ data }: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListContentsLocalCategoriesType[0]> =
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
          // カテゴリ名
          {
            accessorKey: "name",
            id: "name",
            header: "カテゴリ名",
            size: 300,
            filterFn: (row, _columnId, filterValue: string) => {
              return row
                .getValue<string>("name")
                .toLowerCase()
                .includes(filterValue.toLowerCase());
            },
          },
          // 説明文
          {
            accessorKey: "description",
            id: "description",
            header: "説明文",
            size: 500,
            filterFn: (row, _columnId, filterValue: string) => {
              return (
                row
                  .getValue<string>("description")
                  ?.toLowerCase()
                  .includes(filterValue.toLowerCase()) ?? false
              );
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
      noDataText="地域情報カテゴリが登録されていません"
      disablePagenation={true}
      onClickRow={(row) => {
        router.push(`./category/${row.original.id}`);
      }}
    />
  );
}
