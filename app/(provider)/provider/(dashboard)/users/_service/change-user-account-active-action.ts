"use server";

import { siteConfig } from "@/app/_config/site-config";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { sendMail } from "@/core/lib/mail/send-mail";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, userAccounts, users } from "@/db";
import InactiveAccountEmail from "@/emails/user/inactive-account";
import { waitUntil } from "@vercel/functions";
import { and, eq, ne } from "drizzle-orm";
import { parse } from "valibot";
import {
  ChangeUserAccountActiveModel,
  type ChangeUserAccountActiveModelType,
} from "./models";

const actionName = "changeUserAccountActiveAction";

/**
 * [概要]
 * 自治体メンバーのアクティブ状態を変更する
 */
export async function changeUserAccountActiveAction(props: {
  data: ChangeUserAccountActiveModelType;
}): Promise<
  | {
      ok: true;
    }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // ユーザーの権限チェック（運営会社の管理者 or 自治体の管理者のみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    const parsed = parse(ChangeUserAccountActiveModel, props.data);

    // ユーザーアカウントとメールアドレスを取得
    const [userAccount] = await db
      .select({
        id: userAccounts.id,
        name: userAccounts.name,
        email: users.email,
      })
      .from(userAccounts)
      .leftJoin(users, eq(users.id, userAccounts.userId))
      .where(eq(userAccounts.id, parsed.id));

    if (!userAccount) {
      throw new Error("User account not found");
    }

    // ステータスの更新
    await db
      .update(userAccounts)
      .set({ status: parsed.status })
      .where(
        and(eq(userAccounts.id, parsed.id), ne(userAccounts.userId, user.id)),
      );

    // メール送信
    if (parsed.status === "INACTIVE" && userAccount.email) {
      waitUntil(
        sendMail({
          sendTo: [userAccount.email],
          subject: `【${siteConfig.name}】アカウントが停止されました`,
          type: "react",
          react: InactiveAccountEmail({
            email: userAccount.email,
          }),
        }),
      );
    }

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
    });

    return {
      ok: true,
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
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}
