# データ更新についてのガイドライン

- データの更新では、NEXT.jsのサーバーアクションを積極的に利用していく。
- NEXT.jsのドキュメントをよく読んで理解しておく。
  - https://nextjs.org/docs/app/building-your-application/data-fetching/forms-and-mutations

## 運用ルール

- サーバーアクションの名前は、 `xxxXxxxAction` と末尾にActionをつける。
- クライアント側でバリデーションしていても、サーバーアクション側でバリデーションは必要。valibotのモデルを使ってクライアントとサーバー側で同じバリデーションを実施することが望ましい。
- ログインユーザーをチェックする。
- サーバーアクションは例外をスローせず、エラーの内容を戻り値で返す。
- サーバーアクションは、 `app` フォルダ配下の適切なスコープの中で `_service` フォルダ配下の適切な場所に配置する。

## 実装

### サーバーアクションの実装

- サンプル
  `app/(provider)/provider/(dashboard)/point/reward/_service/create-point-reward-action.ts`

- サンプル解説

```tsx
// サーバーアクションにはこの宣言が必要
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
import { db, pointRewards } from "@/db";
import type { PointRewardCategory } from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { parse } from "valibot";
import {
  CreatePointRewardModel,
  type CreatePointRewardModelType,
} from "./models";

// ログにサーバーアクションの名前を出力するために定義
const actionName = "createPointRewardAction";

/**
 * ポイント交換商品を追加する
 */
export async function createPointRewardAction(props: {
  data: CreatePointRewardModelType;
}): Promise<
  { ok: true; data?: { id: string } } | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ログインユーザーのチェック
    const user = await checkCurrentUser();
    // ユーザーの権限チェック（自治体管理者のみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    // サーバーアクションの呼び出しログを残す。
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // valibotでバリデーション
    const parsed = parse(CreatePointRewardModel, props.data);

    // 新規追加
    // drizzleのinsertを使用
    const [result] = await db
      .insert(pointRewards)
      .values({
        name: parsed.name,
        image: parsed.image,
        category: parsed.category as PointRewardCategory,
        requiredPoint: parsed.requiredPoint,
        limitCount: parsed.limitCount,
        rewardEndAt: parsed.rewardEndAt,
        validUntil: parsed.validUntil,
        description: parsed.description,
        notice: parsed.notice,
        status: ActiveStatusEnum.ACTIVE,
      })
      .returning({ id: pointRewards.id });

    // 正常終了
    // サーバーアクションの成功ログを残す。
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
    // 想定外のエラーが発生したとき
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

### サーバーアクションを呼び出すクライアントの実装

- サンプル
  `app/(provider)/provider/(dashboard)/point/reward/_components/delete-point-reward-button.tsx`

- サンプル解説

```tsx
/// 呼び出し側はクライアントコンポーネント
"use client";

import React from "react";
import { useRouter } from "next/navigation";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/core/components/ui/alert-dialog";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { deletePointRewardAction } from "../_service/delete-point-reward-action";

/**
 * ポイント交換商品を削除するボタン
 */
export default function DeletePointRewardButton(props: { id: string; name: string }) {
  // 画面の再読み込み中にローディングするため。
  const [isPending, startTransition] = React.useTransition();
  // 更新のサーバーアクションを実行中
  const [isFetching, setIsFetching] = React.useState<boolean>();
  // 更新処理中にローダーを表示する
  const isMutating = isFetching || isPending;

  const { toast } = useToast();
  const router = useRouter();

  // ボタンクリックでのサーバーアクション呼び出し
  async function onClickDelete() {
    // 呼び出し前にローディングする
    setIsFetching(true);
    // サーバーアクションの呼び出し処理。
    const result = await deletePointRewardAction({
      id: props.id,
    });
    // result.okで分岐
    if (result.ok === true) {
      // 成功時はtoast表示する
      toast({
        title: "ポイント交換商品を削除しました",
      });
      // 画面上のデータを更新するためにサーバーコンポーネントのデータを再取得する。
      // startTransitionを利用することで、再取得中にローディング表示できる。
      startTransition(() => {
        // 前のページに戻る
        // 例えば削除の場合は元のページにブラウザバックさせたくないので、replaceを利用して履歴を更新している。
        router.replace(`../`);
        // サーバーコンポーネントのデータ再取得を行う。
        router.refresh();
      });
    } else {
      // エラー時は、サーバーアクションから返されたエラーメッセージを表示する
      toast({
        variant: "destructive",
        title: result.cause.title,
        description: result.cause.description,
      });
    }
    // 呼び出し後にローディングを終了する
    setIsFetching(false);
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="w-fit" variant="destructive">
          このポイント交換商品を削除する
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>このポイント交換商品を削除しますか？</AlertDialogTitle>
          <AlertDialogDescription>
            {props.name}を削除します。よろしいですか？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>キャンセル</AlertDialogCancel>
          {/* ボタンをクリックしたときにローディングを表示する */}
          <AlertDialogAction onClick={onClickDelete} disabled={isMutating}>
            <ButtonLoader loading={isMutating} />
            削除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```
