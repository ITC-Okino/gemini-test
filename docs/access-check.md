# 権限チェックについて

## ユーザーの権限チェック

特定の権限を持ったユーザーしか実行してはいけない処理を記述する際、基本的に [`checkUserAccess`](/core/lib/role/check-user-access.ts) 関数を使用して権限チェックを行う。この関数は、ユーザーの権限レベルと必要な権限を比較し、アクセスの可否を判断する。

> 権限一覧： https://www.notion.so/773f6c86dcd0447ebcc047573b9b6e6e

### 権限チェックの種類

システムには以下の権限チェック機能が実装されています：

1. スーパーユーザーアクセス (`can-super-user-access.ts`)
2. 自治体メンバーアクセス (`can-provider-member-access.ts`)
3. 加盟店メンバーアクセス (`can-merchant-member-access.ts`)
4. 店舗メンバーアクセス (`can-merchant-store-member-access.ts`)

### 使用例

**自治体管理者、または、その上位権限を持つユーザーのみアクセスを許可する場合**
```ts
import { checkUserAccess } from "@/core/lib/role/check-user-access";

checkUserAccess("provider", {
    role: "ADMIN",
    user: sessionUser,
    providerId: "any-provider-id",
});
```

**加盟店の担当者、または、その上位権限を持つユーザーのみアクセスを許可する場合**
```ts
import { checkUserAccess } from "@/core/lib/role/check-user-access";

checkUserAccess("merchant", {
    role: "MEMBER",
    user: sessionUser,
    providerId: "any-provider-id",
    merchantId: "any-merchant-id",
});
```

**店舗メンバーのアクセスチェック**
```ts
import { checkUserAccess } from "@/core/lib/role/check-user-access";

checkUserAccess("merchantStore", {
    role: "MEMBER",
    user: sessionUser,
    providerId: "any-provider-id",
    merchantId: "any-merchant-id",
    merchantStoreId: "any-store-id"
});
```

さまざまなパターンの使用例については、[`check-user-access.ts`](/core/lib/role/check-user-access.ts) の JSDoc コメントを参照。

### ユーザーの上位権限

ユーザーの各権限に上位権限を設定し、上位権限を持つユーザーは下位権限のユーザーの操作を行うことができるようにする。

- スーパーユーザーは全ての上位権限
- みらい管理者は、自治体管理者、自治体担当者、加盟店管理者、加盟店担当者、店舗担当者の上位権限
- 自治体管理者は、自治体担当者、加盟店管理者、加盟店担当者、店舗担当者の上位権限
- 自治体担当者は、加盟店担当者、店舗担当者の上位権限
- 加盟店管理者は、店舗担当者の上位権限

|  | みらい管理者 | 自治体管理者 | 自治体担当者 | 加盟店管理者 | 店舗担当者 |
| --- | --- | --- | --- | --- | --- |
| スーパーユーザー | Y | Y | Y | Y | Y |
| みらい管理者    | Y | Y | Y | Y | Y |
| 自治体管理者    |   | Y | Y | Y | Y |
| 自治体担当者    |   |   | Y |   | Y |
| 加盟店管理者    |   |   |   | Y | Y |
| 加盟店担当者    |   |   |   |   | Y |
| 店舗担当者      |   |   |   |   | Y |

> 上位権限： https://www.notion.so/11a0a7bae69e806f967cc9ad50883149

### エラーハンドリング

権限チェックが失敗した場合、`AccessDeniedError` が投げられます。このエラーは適切に処理する必要があります。

```ts
try {
    await checkUserAccess("provider", {
        role: "ADMIN",
        user: sessionUser,
        providerId: "any-provider-id",
    });
} catch (error) {
    if (error instanceof AccessDeniedError) {
        // アクセス権限がない場合の処理
    }
    throw error;
}
```

## アクセスチェックの実装場所

### 1. ページアクセス時のチェック

Next.jsのページコンポーネントでは、ページのレンダリング前に権限チェックを行う必要があります：

```ts
// app/(merchant)/merchant/[merchantId]/page.tsx
import { checkUserAccess } from "@/core/lib/role/check-user-access";

export default async function MerchantPage({
  params: { merchantId },
}: {
  params: { merchantId: string };
}) {
  const user = await getCurrentUser();

  // ページアクセス時に権限チェック
  await checkUserAccess("merchant", {
    role: "MEMBER",
    user,
    merchantId,
  });

  return (
    // ... ページコンテンツ
  );
}
```

### 2. サーバーアクションでのチェック

サーバーアクション（フォーム処理など）では、アクション実行前に権限チェックを行います：

```ts
// app/(merchant)/merchant/[merchantId]/actions.ts
"use server";

import { checkUserAccess } from "@/core/lib/role/check-user-access";

export async function updateMerchantInfo(
  merchantId: string,
  formData: FormData
) {
  const user = await getCurrentUser();

  // アクション実行前に権限チェック
  await checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // ... 更新処理
}
```

### 3. データ取得時のチェック

データ取得関数では、データにアクセスする前に権限チェックを行います：

```ts
// app/(merchant)/merchant/[merchantId]/queries.ts
import { checkUserAccess } from "@/core/lib/role/check-user-access";

export async function getMerchantData(merchantId: string) {
  const user = await getCurrentUser();

  // データ取得前に権限チェック
  await checkUserAccess("merchant", {
    role: "MEMBER",
    user,
    merchantId,
  });

  // ... データ取得処理
}
```

### 4. API ルートでのチェック

API ルートハンドラーでは、リクエスト処理前に権限チェックを行います：

```ts
// app/api/merchant/[merchantId]/route.ts
import { checkUserAccess } from "@/core/lib/role/check-user-access";

export async function GET(
  request: Request,
  { params: { merchantId } }: { params: { merchantId: string } }
) {
  try {
    const user = await getCurrentUser();

    // API実行前に権限チェック
    await checkUserAccess("merchant", {
      role: "MEMBER",
      user,
      merchantId,
    });

    // ... APIの処理
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return new Response("Unauthorized", { status: 403 });
    }
    throw error;
  }
}
```

## アクセスチェックのベストプラクティス

1. **早期チェック**
   - 処理の最初にアクセスチェックを行い、不正なアクセスを早期に検出する
   - データベースアクセスなど、重い処理の前にチェックを行う

2. **適切な粒度**
   - 必要最小限の権限でアクセスを許可する
   - 上位権限による操作が必要な場合は、明示的に要求する

3. **エラーハンドリング**
   - アクセス拒否時は適切なエラーメッセージを表示
   - APIレスポンスでは適切なステータスコードを返す

4. **監査ログ**
   - 重要な操作の権限チェック結果はログに記録する
   - アクセス拒否された場合もログに記録する
