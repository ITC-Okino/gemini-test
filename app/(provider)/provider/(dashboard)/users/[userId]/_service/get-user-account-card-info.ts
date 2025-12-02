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
import { db, userAccountCards } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { getUserAccountCardInfoModel } from "./model";

const actionName = "getUserAccountCardInfoAction";

// 戻り値の型
type GetUserAccountCardInfoReturnDataType = {
  cardNo: string;
  pinCode: string;
};

/**
 * 利用者アカウントのカード情報を取得する
 */
export async function getUserAccountCardInfoAction(props: {
  userAccountId: string;
}): Promise<
  | { ok: true; data: GetUserAccountCardInfoReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    // 自治体メンバー以上の権限チェック
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = parse(getUserAccountCardInfoModel, props);

    const result = await db
      .select({
        id: userAccountCards.id,
        cardNo: userAccountCards.cardNo,
        pinCode: userAccountCards.pinCode,
      })
      .from(userAccountCards)
      .where(eq(userAccountCards.userAccountId, parsed.userAccountId))
      .limit(1)
      .get();

    if (!result) {
      return {
        ok: false,
        cause: {
          title: "カード情報が見つかりません",
          description: errorMessages.NotFoundError,
        },
      };
    }

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { id: result.id },
    });

    return { ok: true, data: result };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
    }
    throw new Error(errorMessages.UnexpectedError);
  }
}
