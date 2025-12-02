# データ一覧実装ガイド

## 1. 基本構成

### ファイル構成
```typescript
app/(provider)/provider/(dashboard)/example/
├── _components/
│   └── example-list.tsx        # 一覧表示コンポーネント
├── _service/
│   ├── models.ts               # 型定義
│   └── list-examples.ts        # 一覧取得用Server Action
└── page.tsx                    # ページコンポーネント
```

## 2. ページコンポーネント（page.tsx）

```typescript
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/session";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ExampleList from "./_components/example-list";
import { listExamples } from "./_service/list-examples";

export default async function Page() {
  const user = await checkCurrentUser();
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  // 初期データの取得
  const { examples, count } = await listExamples();

  return (
    <DashboardShell>
      <DashboardHeader heading="一覧" />
      <ExampleList data={examples} totalCount={count} />
    </DashboardShell>
  );
}
```

## 3. 一覧表示コンポーネント（example-list.tsx）

```typescript
"use client";

import DataTable from "@/core/components/data-table/data-table";
import { dateFormat } from "@/core/lib/date";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { getOptionNode } from "@/core/lib/options/get-option-node";
import type { DataTableConfig } from "@/core/types/data-table";
import { useRouter } from "next/navigation";
import React from "react";
import type { ListExamplesType } from "../_service/list-examples";

type Props = {
  data: ListExamplesType["examples"];
  totalCount: number;
};

export default function ExampleList({ data, totalCount }: Props) {
  const router = useRouter();

  // データテーブルの定義
  const config: DataTableConfig<ListExamplesType["examples"][number]> =
    React.useMemo(
      () => ({
        // ツールバーの定義
        toolbarItems: [
          // キーワード検索
          {
            type: "search",
            name: "search",
            placeholder: "キーワードで検索",
          },
          // 絞り込み検索
          {
            type: "faceted",
            name: "category",
            title: "カテゴリ",
            options: categoryOptions,
          },
          // ステータス
          {
            type: "faceted",
            name: "status",
            title: "ステータス",
            options: statusOptions,
          },
        ],
        // カラムの定義
        columns: [
          // テキスト表示
          {
            accessorKey: "name",
            header: "名称",
            size: 256,
          },
          // オプション表示
          {
            accessorKey: "category",
            header: "カテゴリ",
            size: 128,
            cell: (info) => {
              return getOptionNode({
                options: categoryOptions,
                id: info.getValue() as string,
              });
            },
          },
          // 数値表示（右寄せ）
          {
            accessorKey: "amount",
            header: "金額",
            size: 128,
            cell: (info) => {
              return (
                <div className="text-end">
                  {numberDisplayFn(info.getValue() as number)}
                </div>
              );
            },
          },
          // 日付表示
          {
            accessorKey: "createdAt",
            header: "作成日",
            cell: (info) => {
              return dateFormat(info.getValue() as Date, "yyyy年M月d日");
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
      totalCount={totalCount}
      toolbarItems={config.toolbarItems}
      noDataText="データが登録されていません"
      onClickRow={(row) => {
        router.push(`./${row.original.id}`);
      }}
    />
  );
}
```

## 4. データ取得処理（list-examples.ts）

```typescript
import { checkCurrentUser } from "@/core/lib/auth/session";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, examples } from "@/db";
import { and, count, desc, inArray, like, or } from "drizzle-orm";

export async function listExamples({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    category?: string[];
    status?: string[];
  };
} = {}) {
  const user = await checkCurrentUser();
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // 検索条件の構築
  const searchConditions = and(
    // キーワード検索
    filter.search
      ? or(like(examples.name, `%${filter.search}%`))
      : undefined,
    // カテゴリ検索
    filter.category?.length
      ? inArray(examples.category, filter.category)
      : undefined,
    // ステータス検索
    filter.status?.length
      ? inArray(examples.status, filter.status)
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [exampleList, [{ count: exampleCount }]] = await db.batch([
    db
      .select({
        id: examples.id,
        name: examples.name,
        category: examples.category,
        amount: examples.amount,
        createdAt: examples.createdAt,
        status: examples.status,
      })
      .from(examples)
      .where(searchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(examples.createdAt)),

    db.select({ count: count() }).from(examples).where(searchConditions),
  ]);

  return {
    examples: exampleList,
    count: exampleCount,
  };
}

// 戻り値の型
export type ListExamplesType = Awaited<ReturnType<typeof listExamples>>;
```

## 5. データテーブルの機能

### 5.1 ツールバー項目の種類

```typescript
type ToolbarItem =
  | {
      // キーワード検索
      type: "search";
      name: string;
      placeholder?: string;
    }
  | {
      // 絞り込み検索
      type: "faceted";
      name: string;
      title: string;
      options: Option[];
    };
```

### 5.2 カラム定義

```typescript
type ColumnDef = {
  // アクセスキー
  accessorKey: string;
  // ヘッダー名
  header: string;
  // カラム幅
  size?: number;
  // セルの表示内容
  cell?: (info: any) => React.ReactNode;
};
```

### 5.3 ページング

- デフォルトのページサイズは10件
- 最大ページサイズは100件
- ページ番号は0から開始
- URLのクエリパラメータで制御
  - `page`: ページ番号
  - `pageSize`: ページサイズ

### 5.4 検索条件

- URLのクエリパラメータで制御
  - `search`: キーワード検索
  - その他の条件は`toolbarItems`の`name`をキーとして使用
- 複数選択可能な条件はカンマ区切りで指定

## 6. 実装のポイント

1. 型安全性
- `DataTableConfig`型の明示的な使用
- 戻り値の型定義
- 検索条件の型定義

2. エラーハンドリング
- ユーザー認証チェック
- 権限チェック
- ページサイズの制限

3. パフォーマンス
- `useMemo`によるテーブル定義の最適化
- データ取得と件数取得の並列実行
- 適切なインデックスの設定

4. UX
- 行クリックによる詳細画面遷移
- 検索条件のURL保持
- ページングの状態保持
``` 
