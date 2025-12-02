"use client";

import DataTable from "@/core/components/data-table/data-table";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListContentsProcessCategoriesType } from "../_service/list-contents-process-categories";

type Props = {
  data: ListContentsProcessCategoriesType;
};

/**
 * [概要]
 * 手続きカテゴリ一覧を表示するコンポーネント
 */
export function ContentsProcessCategoryList({ data }: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListContentsProcessCategoriesType[0]> =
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
            filterFn: (row, _columnId, filterValue: string) => {
              return row
                .getValue<string>("name")
                .toLowerCase()
                .includes(filterValue.toLowerCase());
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
      noDataText="手続きカテゴリが登録されていません"
      disablePagenation={true}
      onClickRow={(row) => {
        router.push(`./category/${row.original.id}`);
      }}
    />
  );
}
