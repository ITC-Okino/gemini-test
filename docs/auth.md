# 認証についてのガイドライン

[Auth.js(NextAuth v5)](https://authjs.dev/) を利用する

## 認証の設定

`core/lib/auth/index.ts`

- 認証設定：　`lib/auth.ts` を参照

## アプリの設定

`/app/(api)/api/auth/[...all]/route.ts`

```ts
import { auth } from "@/core/lib/auth/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth.handler);
```

## ログイン画面

- メールアドレスを入力すると、メールリンク認証が送信される。

`/(auth)/login`

- ログイン後の初期画面への遷移

`/(auth)/select`

## ユーザー情報の取得

### Server components & Server actions

- `checkCurrentUser` でユーザー情報を取得する。
- ユーザー情報が取得できない場合、ログイン画面へリダイレクトする。

```tsx
import { checkCurrentUser } from "@/core/lib/auth/session";

const user = await checkCurrentUser();
```

- `getCurrentUser` ユーザー情報を取得する。取得できない場合はNullを返す

### Client component

- server component から props で渡すようにする。

### Sessionに含まれる情報

- 自治体ユーザーの情報、運営会社ユーザーの情報、一般利用者としての情報がまとめて返される。
- メインのuserはメールアドレスで一意になり、そのuserに紐づく形で各ユーザー情報が紐づく。
  - 参照： `core/types/next-auth.d.ts`
  - 含まれるユーザー情報
    - AdminUser : 運営会社ユーザー
    - ProviderMember : 自治体ユーザー
    - UserAccount : 一般利用者
