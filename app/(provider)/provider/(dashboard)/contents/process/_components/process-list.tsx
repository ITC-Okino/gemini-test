"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import {
  contentsDisplayTargetOptions,
  contentsInformationStatusOptions,
} from "@/core/lib/options/contents-options";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import {
  ContentsStatusEnum,
  type DisplayTarget,
} from "@/db/schema/contents.enum";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListProcessType } from "../_service/list-process";
import type { ListProcessCategoriesType } from "../_service/list-process-categories";

type Props = {
  data: ListProcessType["process"];
  totalCount: number;
  categories: ListProcessCategoriesType;
};

/**
 * [概要]
 * 手続き一覧を表示するコンポーネント
 */
export default function ProcessList({ data, totalCount, categories }: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListProcessType["process"][number]> =
    React.useMemo(
      () => ({
        toolbarItems: [
          // キーワード検索
          {
            type: "search",
            name: "search",
            placeholder: placeholders.keywordSearch,
          },
          // カテゴリ
          {
            type: "faceted",
            name: "categoryId",
            title: "カテゴリ",
            options: categories.map((category) => ({
              id: category.id,
              name: category.name,
            })),
          },
          // 表示範囲
          {
            type: "faceted",
            name: "displayTarget",
            title: "表示範囲",
            options: contentsDisplayTargetOptions,
          },
          // ステータス
          {
            type: "checkbox",
            name: "active",
            label: "公開中のみ",
            defaultChecked: false,
          },
        ],
        columns: [
          // 手続き名
          {
            accessorKey: "title",
            header: "手続き名",
          },
          // カテゴリ
          {
            accessorKey: "categoryId",
            header: "カテゴリ",
            cell: (info) => {
              const value = info.getValue() as string;
              const category = categories.find(
                (category) => category.id === value,
              );
              return category ? category.name : "";
            },
          },
          // 表示範囲
          {
            accessorKey: "displayTarget",
            header: "表示範囲",
            size: 128,
            cell: (info) => {
              const value = info.getValue() as DisplayTarget;
              return getOptionNode({
                options: contentsDisplayTargetOptions,
                id: value,
              });
            },
          },
          // 表示優先順位
          {
            accessorKey: "displayOrder",
            header: "表示優先順位",
            size: 128,
          },
          // 表示開始日時
          {
            accessorKey: "displayStartAt",
            header: "公開日時",
            cell: (info) => {
              const value = info.getValue() as Date | null;
              return value ? dateFormat(value, "yyyy年M月d日 HH:mm") : "-";
            },
          },
          // よく利用される手続き
          {
            accessorKey: "frequentlyUsed",
            header: "よく利用される手続き",
            size: 130,
            cell: (info) => {
              const value = info.getValue() as boolean;
              return value ? <Check className="mx-auto size-4" /> : null;
            },
          },
          // ステータス
          {
            accessorKey: "status",
            header: "ステータス",
            size: 128,
            cell: (info) => {
              const status = info.getValue() as string;
              const now = new Date();
              const displayStartAt = info.row.original.displayStartAt;

              // 非公開判定
              if (
                status !== ContentsStatusEnum.ACTIVE ||
                (displayStartAt && displayStartAt > now)
              ) {
                return getOptionNode({
                  options: contentsInformationStatusOptions,
                  id: ContentsStatusEnum.INACTIVE,
                });
              }

              // 公開中
              return getOptionNode({
                options: contentsInformationStatusOptions,
                id: ContentsStatusEnum.ACTIVE,
              });
            },
          },
        ],
      }),
      [categories],
    );

  return (
    <DataTable
      columns={config.columns}
      data={data}
      totalCount={totalCount}
      toolbarItems={config.toolbarItems}
      noDataText="手続きが登録されていません"
      onClickRow={(row) => {
        router.push(`./process/${row.original.id}`);
      }}
    />
  );
}
