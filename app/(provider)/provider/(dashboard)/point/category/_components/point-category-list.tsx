"use client";

import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { DataTableRowActions } from "@/core/components/data-table/data-table-row-actions";
import type { DataTableConfig } from "@/core/types/data-table";
import { Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ListPointCategoriesType } from "../_service/list-point-categories";
import DeletePointCategory from "./delete-point-category";

type Props = {
  data: ListPointCategoriesType;
  readonly?: boolean;
};

/**
 * [概要]
 * ポイント種別一覧を表示するコンポーネント
 */
export default function PointCategoryList({ data, readonly }: Props) {
  const router = useRouter();
  // 削除中の行
  const [deleteRow, setDeleteRow] = React.useState<
    ListPointCategoriesType[0] | undefined
  >(undefined);

  // データテーブルの定義
  const config: DataTableConfig<ListPointCategoriesType[0]> = React.useMemo(
    () => ({
      toolbarItems: [],
      columns: [
        // 表示順
        {
          accessorKey: "displayOrder",
          id: "displayOrder",
          header: "表示順",
          size: 100,
          cell: (info) => {
            const displayOrder = info.getValue() as number;
            // 表示順が0始まりのため、1始まりに変換
            return <div className="text-end">{displayOrder + 1}</div>;
          },
        },
        // ポイント種別
        {
          accessorKey: "name",
          id: "name",
          size: 256,
          header: "種別名",
        },
        // 説明文
        {
          accessorKey: "description",
          id: "description",
          size: 512,
          header: "説明",
        },
        ...(!readonly
          ? [
              {
                id: "actions",
                size: 60,
                // biome-ignore lint/suspicious/noExplicitAny: <explanation>
                cell: (info: any) => {
                  const row = info.row.original;
                  return row.fixed ? null : (
                    <div className="flex justify-end">
                      <DataTableRowActions
                        items={[
                          {
                            icon: <Trash className="size-3.5" />,
                            className:
                              "text-destructive focus:text-destructive",
                            title: "削除",
                            async onClick(row) {
                              setDeleteRow(
                                row.original as ListPointCategoriesType[0],
                              );
                            },
                          },
                        ]}
                        row={row}
                      />
                    </div>
                  );
                },
              },
            ]
          : []),
      ],
    }),
    [readonly],
  );

  return (
    <>
      <div className="overflow-x-auto">
        <DataTable
          columns={config.columns}
          data={data}
          toolbarItems={config.toolbarItems}
          noDataText="ポイント種別が登録されていません"
          disableViewOptions={true}
          onClickRow={(row) => {
            router.push(`./category/${row.original.id}`);
          }}
        />
      </div>
      {/* 削除用のアラートダイアログ */}
      {deleteRow && (
        <DeletePointCategory
          data={deleteRow}
          onClose={() => setDeleteRow(undefined)}
        />
      )}
    </>
  );
}
