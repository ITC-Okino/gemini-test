"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, userAccounts, users } from "@/db";
import { ActiveStatusEnum } from "@/db/enum";
import { desc, eq } from "drizzle-orm";

/**
 * CSV出力用に全ユーザーアカウントデータを取得する内部関数
 * フィルター条件なし、ページングなしで全データを返す
 * アクティブステータスのデータのみを対象とする
 */
async function listUserAccountsForCsv() {
  // 全データ取得（アクティブデータのみ）
  const data = await db
    .select({
      id: userAccounts.id,
      name: userAccounts.name,
      kana: userAccounts.kana,
      tel: userAccounts.tel,
      zip: userAccounts.zip,
      prefecture: userAccounts.prefecture,
      city: userAccounts.city,
      address1: userAccounts.address1,
      status: userAccounts.status,
      user: {
        email: users.email,
      },
    })
    .from(userAccounts)
    .innerJoin(users, eq(userAccounts.userId, users.id))
    .where(eq(userAccounts.status, ActiveStatusEnum.ACTIVE)) // アクティブデータのみ
    .orderBy(desc(userAccounts.createdAt));

  return data;
}

/**
 * CSV出力用全ユーザーアカウント取得の戻り値型
 */
export type ListUserAccountsForCsvType = Awaited<
  ReturnType<typeof listUserAccountsForCsv>
>;

const actionName = "listUserAccountsForCsvAction";

/**
 * CSV出力用に全ユーザーアカウントデータを取得するサーバーアクション
 * フィルター条件なし、ページングなしで全データを返す
 * アクティブステータスのデータのみを対象とする
 */
export async function listUserAccountsForCsvAction(): Promise<
  | { ok: true; data: ListUserAccountsForCsvType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ログインチェック
    const user = await checkCurrentUser();
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });

    logServerAction({
      actionName,
      params: {},
      user,
    });

    // データ取得
    const data = await listUserAccountsForCsv();

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { count: data.length },
    });

    return { ok: true, data };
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
          title: "ユーザーアカウントデータの取得に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
