# データフォーム実装ガイド

## 1. 基本構成

### ファイル構成
```typescript
app/(provider)/provider/(dashboard)/example/
├── _components/
│   └── example-form.tsx        # フォームコンポーネント
├── _service/
│   ├── models.ts               # バリデーションモデル
│   ├── create-example-action.ts  # 作成用Server Action
│   └── update-example-action.ts  # 更新用Server Action
```

## 2. フォーム定義（example-form.tsx）

```typescript
"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { useToast } from "@/core/components/ui/use-toast";
import { numberDisplayFn } from "@/core/lib/display-fn";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { useMemo } from "react";
import { createExampleAction } from "../_service/create-example-action";
import { updateExampleAction } from "../_service/update-example-action";
import { CreateExampleModel, UpdateExampleModel } from "../_service/models";

type Props = {
  mode: FormMode;
  data?: GetExampleType;
};

export default function ExampleForm({ mode, data }: Props) {
  const { toast } = useToast();

  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "サンプルフォーム",
      fields: {
        name: {
          label: "名称",
          required: true,
          type: "text",
          placeholder: "例）サンプル名称",
        },
        description: {
          label: "説明",
          required: true,
          type: "textarea",
          placeholder: placeholders.description,
        },
        category: {
          label: "カテゴリ",
          required: true,
          type: "radio",
          options: categoryOptions,
          valueType: "string",
          displayFn: (value) => getOptionName({ options: categoryOptions, id: value }),
        },
        amount: {
          label: "金額",
          required: true,
          type: "number",
          placeholder: placeholders.amount,
          displayFn: numberDisplayFn,
        },
        image: {
          label: "画像",
          required: true,
          type: "image",
          uploadPath: "/examples",
          onEdit: async (url: string) => {
            if (!data?.id) return;
            const result = await updateExampleAction({
              data: { id: data.id, image: url },
            });
            if (!result.ok) {
              toast({
                title: "画像の更新に失敗しました",
                description: errorMessages.SERVER_RESPONSE_ERROR,
              });
            }
          },
          onDelete: () => {},
        },
      },
    }),
    [data?.id, toast],
  );

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createExampleAction}
          model={CreateExampleModel}
          objectDef={objectDef}
        />
      ) : data ? (
        <DataDisplay
          action={updateExampleAction}
          model={UpdateExampleModel}
          objectDef={objectDef}
          defaultValues={data}
          updateKeys={{ id: data.id }}
        />
      ) : null}
    </div>
  );
}
```

## 3. バリデーション定義（models.ts）

```typescript
import {
  cuidSchema,
  descriptionSchema,
  nameSchema,
  numberSchema,
} from "@/core/lib/valibot/schemas/basic";
import { type InferOutput, object, optional, string } from "valibot";

export const CreateExampleModel = object({
  name: nameSchema,
  description: descriptionSchema,
  category: string("カテゴリを選択してください"),
  amount: numberSchema,
  image: string("画像を選択してください"),
});

export type CreateExampleModelType = InferOutput<typeof CreateExampleModel>;

export const UpdateExampleModel = object({
  id: cuidSchema,
  name: optional(nameSchema),
  description: optional(descriptionSchema),
  category: optional(string()),
  amount: optional(numberSchema),
  image: optional(string()),
});

export type UpdateExampleModelType = InferOutput<typeof UpdateExampleModel>;
```

## 4. Server Action実装

### 作成処理（create-example-action.ts）

```typescript
"use server";

import { checkCurrentUser } from "@/core/lib/auth/session";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, examples } from "@/db";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { parse } from "valibot";
import { CreateExampleModel, type CreateExampleModelType } from "./models";

const actionName = "createExampleAction";

export async function createExampleAction(props: {
  data: CreateExampleModelType;
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(CreateExampleModel, props.data);

    const [result] = await db
      .insert(examples)
      .values({
        name: parsed.name,
        description: parsed.description,
        category: parsed.category,
        amount: parsed.amount,
        image: parsed.image,
        status: ActiveStatusEnum.ACTIVE,
      })
      .returning({ id: examples.id });

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
```

### 更新処理（update-example-action.ts）

```typescript
"use server";

import { checkCurrentUser } from "@/core/lib/auth/session";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, examples } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { UpdateExampleModel, type UpdateExampleModelType } from "./models";

const actionName = "updateExampleAction";

export async function updateExampleAction(props: {
  data: UpdateExampleModelType;
}): Promise<
  | { ok: true; data?: { name: string } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(UpdateExampleModel, props.data);

    const [result] = await db
      .update(examples)
      .set({
        name: parsed.name,
        description: parsed.description,
        category: parsed.category,
        amount: parsed.amount,
        image: parsed.image,
      })
      .where(eq(examples.id, parsed.id))
      .returning({ name: examples.name });

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
```

この実装例では以下の点に注意を払っています：

1. 型安全性
- `ObjectDef`型の明示的な使用
- Server Actionの戻り値の型定義
- バリデーションモデルの型定義

2. エラーハンドリング
- ログ出力
- エラーメッセージの統一
- 適切なエラー型の使用

3. セキュリティ
- ユーザー認証チェック
- 権限チェック
- バリデーション

4. パフォーマンス
- `useMemo`によるフォーム定義の最適化
- 適切なキャッシング
