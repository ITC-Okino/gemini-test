データベースの設計・実装ガイドラインを作成いたしました：

# SQLite + Drizzle ORMデータベース設計ガイドライン

## 1. フォルダ構成

```
db/
├── health/              # ヘルスチェック関連
├── migrations/          # マイグレーションファイル
│   └── meta/           # マイグレーションメタデータ
├── schema/             # スキーマ定義
│   ├── core/          # コアスキーマ定義
│   └── *.ts           # 機能別スキーマファイル
├── enum.ts            # Enumのエクスポート
├── er.md              # ER図（Mermaid形式）
├── index.ts           # DBクライアント設定
└── schema.ts          # スキーマのエクスポート
```

## 2. スキーマ定義の分割方針

### 2.1 機能別モジュール分割
- 関連する機能ごとにファイルを分割（例: `user.ts`, `payment.ts`, `merchant.ts`）
- 各機能のEnumは別ファイルに定義（例: `user.enum.ts`）

### 2.2 コアモジュール
`schema/core/` 配下に共通で使用するスキーマを配置:
```typescript
// 共通スキーマ
export const commonSchema = {
  id: text().primaryKey().$defaultFn(() => getId()),
  createdAt: integer({ mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer({ mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date())
};
```

## 3. テーブル定義ルール

### 3.1 基本構造
```typescript
export const tableName = sqliteTable(
  "TableName",
  {
    // カラム定義
    ...commonSchema, // 共通カラム
  },
  (table) => ({
    // インデックス定義
  })
);
```

### 3.2 命名規則
- テーブル名: パスカルケース（例: `UserAccount`）
- カラム名: キャメルケース（例: `createdAt`）
- インデックス名: キャメルケース + Idx（例: `userAccountNameIdx`）

### 3.3 リレーション定義
```typescript
export const tableRelations = relations(table, ({ one, many }) => ({
  relatedTable: one(relatedTable, {
    fields: [table.foreignKey],
    references: [relatedTable.id],
  }),
}));
```

## 4. 型定義とEnum

### 4.1 Enumの定義方法
```typescript
export const StatusEnum = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;

export const StatusOptions = [
  StatusEnum.ACTIVE,
  StatusEnum.INACTIVE,
] as const;

export type Status = (typeof StatusEnum)[keyof typeof StatusEnum];
```

### 4.2 カラムでのEnum使用
```typescript
status: text({ enum: StatusOptions }).notNull().default("ACTIVE"),
```

## 5. インデックス設計

### 5.1 基本ルール
- 主キーは必須
- 外部キーには必ずインデックスを作成
- 検索条件として使用されるカラムにはインデックスを作成

### 5.2 インデックス定義
```typescript
(table) => ({
  nameIdx: index("tableNameIdx").on(table.name),
  uniqueIdx: uniqueIndex("tableUniqueIdx").on(table.uniqueField),
  compositeIdx: index("tableCompositeIdx").on(table.field1, table.field2),
});
```

## 6. マイグレーション管理

### 6.1 マイグレーションファイル
- タイムスタンプ付きの連番で管理
- SQLファイルとして保存
- メタデータはJSONで管理

### 6.2 マイグレーション実行
```bash
npm run db:generate  # マイグレーションファイル生成
npm run db:migrate   # マイグレーション実行
```

## 7. ヘルスチェック

```typescript
export async function dbHealthCheck() {
  await db.run("SELECT 1");
  return true;
}
```

## 8. 環境設定

```typescript
export const db = drizzle({
  connection: {
    url: process.env.TURSO_CONNECTION_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
  schema,
});
```

このガイドラインに従うことで、一貫性のある保守性の高いデータベース実装が可能となります。


# @schemaフォルダ内のファイル概要

## 1. contents.ts
**概要**: コンテンツ管理に関するスキーマ定義
**主なテーブル**:
- `ContentsLocalCategory`: ローカルコンテンツのカテゴリ管理
- `ContentsProcessCategory`: コンテンツの表示制御・ターゲティング設定

## 2. payment.ts
**概要**: 決済システムの中核となるスキーマ定義
**主なテーブル**:
- `Payment`: 決済実績の管理
- `PaymentTransaction`: 決済詳細トランザクション
- `PaymentOrder`: 支払い注文管理
- `PaymentOrderToken`: 決済トークン管理

## 3. point.ts
**概要**: ポイントシステムに関するスキーマ定義
**主なテーブル**:
- `PointEvent`: ポイントイベント管理
- `PointReward`: ポイント交換商品管理
- `PointRewardShipment`: ポイント商品の出荷管理
- `PointRewardUsage`: ポイント使用履歴

## 4. merchant.ts
**概要**: 加盟店管理に関するスキーマ定義
**主なテーブル**:
- `Merchant`: 加盟店情報
- `MerchantStore`: 加盟店の店舗情報
- `MerchantTerminal`: 加盟店端末管理

## 5. user.ts
**概要**: ユーザー管理に関するスキーマ定義
**主なテーブル**:
- `UserAccount`: ユーザーアカウント情報
- `UserProfile`: ユーザープロファイル情報
- `UserPreference`: ユーザー設定情報

## 6. provider.ts
**概要**: サービス提供者（自治体等）に関するスキーマ定義
**主なテーブル**:
- `Provider`: サービス提供者情報
- `ProviderTerminal`: 提供者端末管理
- `ProviderStaff`: 提供者スタッフ管理

## 7. common.ts
**概要**: 共通で使用される基本スキーマ定義
**主な定義**:
- `commonSchema`: ID、作成日時、更新日時などの共通フィールド
- 共通のユーティリティ関数やヘルパー

## 8. Enumファイル群 (*.enum.ts)
**概要**: 各機能で使用される列挙型の定義
- `contents.enum.ts`: コンテンツ関連の列挙型
- `payment.enum.ts`: 決済関連の列挙型
- `point.enum.ts`: ポイント関連の列挙型
- `provider.enum.ts`: 提供者関連の列挙型
- `user.enum.ts`: ユーザー関連の列挙型
- `common.enum.ts`: 共通で使用される列挙型
