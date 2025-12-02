"use client";

import DataTable from "@/core/components/data-table/data-table";
import {
  telDisplayFn,
  userAccountAddressWithZipDisplayFn,
} from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { activeOptionsWithNode } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import type { ListMerchantsType } from "../_service/list-merchants";

type Props = {
  result: ListMerchantsType;
};

const config: DataTableConfig<ListMerchantsType["data"][0]> = {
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
    // 加盟店ID
    {
      accessorKey: "customId",
      id: "customId",
      header: "加盟店ID",
    },
    // 加盟店名
    {
      accessorKey: "name",
      id: "name",
      header: "加盟店名",
    },
    // 住所
    {
      // accessorKey: "address",
      id: "address",
      header: "住所",
      minSize: 300,
      cell: ({ row }) =>
        userAccountAddressWithZipDisplayFn({
          zip: row.original.zip,
          prefecture: row.original.prefecture,
          city: row.original.city,
          address1: row.original.address1,
        }),
    },
    // 電話番号
    {
      accessorKey: "tel",
      id: "tel",
      header: "電話番号",
      cell: ({ row }) => telDisplayFn(row.original.tel),
    },
    // ステータス
    {
      accessorKey: "status",
      id: "status",
      header: "ステータス",
      maxSize: 15500,
      cell: (info) => {
        const status = info.getValue() as string;
        return getOptionNode({
          id: status,
          options: activeOptionsWithNode,
        });
      },
    },
  ],
};

/**
 * [概要]
 * 加盟店を一覧表示する。
 */
export default function MerchantList({ result }: Props) {
  const router = useRouter();

  return (
    <DataTable
      columns={config.columns}
      data={result.data}
      toolbarItems={config.toolbarItems}
      totalCount={result.count}
      onClickRow={(row) => {
        // 詳細表示画面に遷移する
        router.push(`/merchant/${row.original.id}`);
      }}
    />
  );
}
