"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { UnexpectedError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { ActiveStatusEnum, db, merchantStores } from "@/db";
import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { parse } from "valibot";
import { ToggleMerchantStorePublishModel } from "./models";

const actionName = "toggleMerchantStorePublishAction";

/**
 * 店舗の公開/非公開切り替え
 *
 * [概要]
 * 店舗の公開/非公開を切り替える
 */
export default async function toggleMerchantStorePublishAction(props: {
  merchantId: string;
  storeId: string;
}): Promise<
  | {
      ok: true;
      published: boolean;
    }
  | { ok: false; cause: ErrorResponseBody }
> {
  const { merchantId, storeId } = props;

  try {
    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（加盟店の管理者のみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 入力値のバリデーション
    const parsed = parse(ToggleMerchantStorePublishModel, {
      storeId,
      merchantId,
    });

    const merchantStore = await db
      .select()
      .from(merchantStores)
      .where(
        and(
          eq(merchantStores.id, parsed.storeId),
          eq(merchantStores.merchantId, parsed.merchantId),
          // 有効な店舗のみを対象とする
          eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        ),
      )
      .get();

    if (!merchantStore) {
      throw new UnexpectedError("有効な店舗が見つかりませんでした。", {
        cause: {
          title: "有効な店舗が見つかりませんでした。",
          additionalData: {
            storeId,
            merchantId,
          },
        },
      });
    }

    // 公開/非公開切り替え
    const [result] = await db
      .update(merchantStores)
      .set({
        published: !merchantStore.published,
        publishedChangedAt: DateTime.now().toJSDate(),
      })
      .where(eq(merchantStores.id, parsed.storeId))
      .returning();

    // キャッシュの更新
    revalidateTag("all-merchant-stores-list"); // 店舗一覧取得用タグのキャッシュを更新

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      published: result.published,
    };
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
