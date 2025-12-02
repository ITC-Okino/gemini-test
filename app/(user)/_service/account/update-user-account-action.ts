"use server";

import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { convertYmdToString } from "@/core/lib/utils/string";
import { db } from "@/db";
import { userAccounts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { checkUserWithAccount } from "../provider/check-user-with-account.ts";
import type { CreateUserAccountReturnDataType } from "./create-user-account-action";
import {
  UpdateUserAccountModel,
  type UpdateUserAccountModelType,
} from "./models";

const actionName = "updateUserAccountAction";

/**
 * [概要]
 * 利用者を更新する
 */
export async function updateUserAccountAction(props: {
  data: UpdateUserAccountModelType;
}): Promise<
  | { ok: true; data?: CreateUserAccountReturnDataType }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    // 自治体のユーザーとしてログイン済みかどうかの確認
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 退会予定の利用者の場合はエラーを返却
    if (user.userAccount.cancelScheduledDate) {
      throw new Error("退会予定の利用者のため編集できません");
    }

    // modelのバリデーション
    const parsed = parse(UpdateUserAccountModel, props.data);

    // 生年月日がフォームでは個々の項目になっているので単一の文字列に連結する
    const dateOfBirthString = parsed.dateOfBirth
      ? convertYmdToString({
          year: parsed.dateOfBirth.year,
          month: parsed.dateOfBirth.month,
          day: parsed.dateOfBirth.day,
        })
      : undefined;

    // 更新
    const [result] = await db
      .update(userAccounts)
      .set({
        name: parsed.name,
        kana: parsed.kana,
        zip: parsed.address?.zip,
        prefecture: parsed.address?.prefecture,
        city: parsed.address?.city,
        address1: parsed.address?.address1,
        tel: parsed.tel ?? undefined,
        dateOfBirth: dateOfBirthString,
        gender: parsed.gender,
      })
      .where(eq(userAccounts.id, parsed.id))
      .returning({ id: userAccounts.id });

    // 正常終了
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
