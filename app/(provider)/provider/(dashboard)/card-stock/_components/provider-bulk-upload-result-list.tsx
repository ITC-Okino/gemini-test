"use client";

import type { DataTableConfig } from "@/core/types/data-table";
import type { CardStockUploadOperation } from "@/db/schema/provider.enum";
import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { Tag } from "@/core/components/ui/tag";
import { dateTimeDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { processStatusOptionsWithNode } from "@/core/lib/options/status-options";
import type { listBulkUploadResultType } from "../_service/list/list-bulk-upload-result";

type Props = {
  data: listBulkUploadResultType;
  totalCount?: number;
};

// クーポン一覧の定義
function uploadResultListConfig(): DataTableConfig<
  listBulkUploadResultType[0]
> {
  return {
    toolbarItems: [],
    columns: [
      // 操作
      {
        accessorKey: "operation",
        id: "operation",
        header: "操作",
        size: 128,
        cell: (info) => (
          <span>
            {(info.getValue() as CardStockUploadOperation) === "ADD" ? (
              <Tag variant="secondary">一括登録</Tag>
            ) : (
              <Tag variant="destructive">一括削除</Tag>
            )}
          </span>
        ),
      },

      // 登録日時
      {
        accessorKey: "createdAt",
        id: "createdAt",
        header: "登録日時",
        size: 128,
        cell: (info) => (
          <span>{dateTimeDisplayFn(new Date(info.getValue() as number))}</span>
        ),
      },
      // 処理ステータス
      {
        accessorKey: "status",
        id: "status",
        header: "ステータス",
        size: 128,
        cell: (info) => {
          const status = info.getValue() as string;
          return getOptionNode({
            id: status,
            options: processStatusOptionsWithNode,
          });
        },
      },
      // 登録枚数
      {
        accessorKey: "recordCount",
        id: "recordCount",
        header: "登録枚数",
        size: 128,
        cell: (info) => (
          <span>{(info.getValue() as number).toLocaleString()}</span>
        ),
      },
      // 処理件数
      {
        accessorKey: "processed",
        id: "processed",
        header: "処理件数",
        size: 128,
        cell: (info) => (
          <span>{(info.getValue() as number).toLocaleString()}</span>
        ),
      },
      // 連番先頭
      {
        accessorKey: "startCardNo",
        id: "startCardNo",
        header: "連番先頭",
        size: 128,
        cell: (info) => <span>{info.getValue() as string}</span>,
      },
      // 連番末尾
      {
        accessorKey: "endCardNo",
        id: "endCardNo",
        header: "連番末尾",
        size: 128,
        cell: (info) => <span>{info.getValue() as string}</span>,
      },
    ],
  };
}

/**
 * [概要]
 * 一括アップロードの結果をステータスごとに表示する。
 */
export default function ProviderBulkUploadResultList(props: Props) {
  const data = props.data;

  const { columns, toolbarItems } = React.useMemo(() => {
    return uploadResultListConfig();
  }, []);

  return (
    <DataTable
      columns={columns}
      data={data}
      disablePagenation={true}
      toolbarItems={toolbarItems}
      totalCount={props.totalCount}
    />
  );
}
