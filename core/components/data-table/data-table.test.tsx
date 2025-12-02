// useRouterのmock
import mockUseRouter from "@/tests/mocks/mock-use-router";
import { render } from "@/tests/test-utils";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";

import { dateFormat } from "@/core/lib/date";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import { merchantPointEventStatusOptions } from "@/core/lib/options/status-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { DataTableConfig } from "@/core/types/data-table";
import type { PointEventStatus } from "@/db/schema/point.enum";
import DataTable from "./data-table";
// データテーブルの定義

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
const config: DataTableConfig<any> = {
  toolbarItems: [
    // キーワード検索
    {
      type: "search",
      name: "search",
      placeholder: placeholders.keywordSearch,
    },
    // ステータス
    {
      type: "faceted",
      name: "status",
      title: "ステータス",
      options: merchantPointEventStatusOptions,
    },
    // チェックボックス
    {
      type: "checkbox",
      name: "active",
      label: "有効のみ",
      defaultChecked: true,
    },
  ],
  columns: [
    // タイトル
    {
      accessorKey: "name",
      size: 256,
      header: "タイトル",
    },
    // ポイント数
    {
      accessorKey: "rewardPoint",
      header: "ポイント数",
      size: 128,
      cell: (info) => {
        return <div className="text-end">{info.getValue() as number}</div>;
      },
    },
    // ポイント種別
    {
      accessorKey: "pointCategory.name",
      header: "ポイント種別",
      size: 256,
    },
    // 開始日
    {
      accessorKey: "validFrom",
      header: "開始日",
      cell: (info) => {
        return dateFormat(info.getValue() as Date, "yyyy年M月d日");
      },
    },
    // 終了日
    {
      accessorKey: "validTo",
      header: "終了日",
      cell: (info) => {
        return dateFormat(info.getValue() as Date, "yyyy年M月d日");
      },
    },
    // 付与数
    {
      accessorKey: "assignedCount",
      header: "付与数",
      size: 128,
      cell: (info) => {
        return <div className="text-end">{info.getValue() as number}</div>;
      },
    },
    // 上限ポイント数
    {
      accessorKey: "limitPoint",
      header: "上限ポイント数",
      size: 128,
      cell: (info) => {
        return <div className="text-end">{info.getValue() as number}</div>;
      },
    },
    // ステータス
    {
      accessorKey: "status",
      header: "ステータス",
      cell: (info) => {
        const status = info.getValue() as PointEventStatus;
        const node = getOptionNode({
          options: merchantPointEventStatusOptions,
          id: status,
        });
        return node;
      },
    },
  ],
};
describe("data-table.test.tsx", () => {
  beforeAll(() => {
    // Mockのセットアップ
    mockUseRouter();
  });

  afterAll(() => {
    // データのクリーンアップ
  });

  afterEach(() => {
    //
  });

  test("data-table.test.tsx", async () => {
    const screen = render(
      <DataTable
        columns={config.columns}
        data={[]}
        toolbarItems={config.toolbarItems}
      />,
    );
    // const user = userEvent.setup();
    expect(screen).toMatchSnapshot();
  });
});
