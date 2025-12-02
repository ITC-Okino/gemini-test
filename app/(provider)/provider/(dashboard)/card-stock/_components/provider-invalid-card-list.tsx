"use client";

import React from "react";

import DataTable from "@/core/components/data-table/data-table";
import { dateTimeDisplayFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import type { ListInvalidCardsType } from "../_service/list/list-invalid-card";

type Props = {
  data: ListInvalidCardsType;
  totalCount?: number;
};

// 無効カード一覧
function invalidCardListConfig(): DataTableConfig<ListInvalidCardsType[0]> {
  return {
    toolbarItems: [
      // キーワード検索
      {
        type: "search",
        name: "search",
        placeholder: placeholders.keywordSearch,
      },
    ],
    columns: [
      // カード番号
      {
        accessorKey: "cardNo",
        id: "cardNo",
        header: "カード番号",
        size: 128,
      },
      // 登録日
      {
        accessorKey: "createdAt",
        id: "createdAt",
        header: "登録日時",
        size: 128,
        cell: (info) => (
          <span>{dateTimeDisplayFn(new Date(info.getValue() as number))}</span>
        ),
      },
      // 更新日
      {
        accessorKey: "updatedAt",
        id: "updatedAt",
        header: "更新日時",
        size: 128,
        cell: (info) => (
          <span>{dateTimeDisplayFn(new Date(info.getValue() as number))}</span>
        ),
      },
    ],
  };
}

/**
 * [概要]
 * 無効カードの一覧
 */
export default function InvalidCardList(props: Props) {
  const data = props.data;

  const { columns, toolbarItems } = React.useMemo(() => {
    return invalidCardListConfig();
  }, []);

  return (
    <DataTable
      columns={columns}
      data={data}
      toolbarItems={toolbarItems}
      totalCount={props.totalCount}
    />
  );
}
