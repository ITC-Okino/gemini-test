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
import { useRouter } from "next/navigation";
import React from "react";
import type { ListLocalType } from "../_service/list-local";
import type { ListLocalCategoriesType } from "../_service/list-local-categories";

type Props = {
  data: ListLocalType["local"];
  totalCount: number;
  categories: ListLocalCategoriesType;
};

/**
 * [概要]
 * 地域情報一覧を表示するコンポーネント
 */
export default function LocalList({ data, totalCount, categories }: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListLocalType["local"][number]> = React.useMemo(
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
        // タイトル
        {
          accessorKey: "title",
          header: "タイトル",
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
        // スラッグ
        {
          accessorKey: "slug",
          header: "スラッグ",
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
        // 表示開始日時
        {
          accessorKey: "displayStartAt",
          header: "公開日時",
          cell: (info) => {
            const value = info.getValue() as Date | null;
            return value ? dateFormat(value, "yyyy年M月d日 HH:mm") : "-";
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
      noDataText="地域情報が登録されていません"
      onClickRow={(row) => {
        router.push(`./local/${row.original.id}`);
      }}
    />
  );
}
