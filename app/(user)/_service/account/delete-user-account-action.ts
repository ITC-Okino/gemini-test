"use server";

import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { UnexpectedError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { sendMail } from "@/core/lib/mail/send-mail";
import { db } from "@/db";
import { userAccounts } from "@/db/schema";
import DeleteAccountEmail from "@/emails/user/delete-account";
import { waitUntil } from "@vercel/functions";
import { and, eq } from "drizzle-orm";
import { checkUserWithAccount } from "../provider/check-user-with-account.ts";

const actionName = "deleteUserAccountAction";

/**
 * [概要]
 * 利用者アカウントの削除を実行するアクション
 *
 * [詳細]
 * - UserAccountオブジェクトを削除する
 *   - Userオブジェクトは残ったまま
 * - UserAccountオブジェクトを削除できたら、メールを送信する
 */
export async function deleteUserAccountAction(): Promise<
  | { ok: true }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: {},
      user,
    });

    // 本来ありえないはず
    if (!user.email) {
      throw new UnexpectedError("User email is not set");
    }

    // アカウントの退会予約 30日後に退会を実行する
    const thirtyDaysFromNow = DateTime.now()
      .plus({ days: 30 })
      .toFormat("yyyy-MM-dd");

    await db
      .update(userAccounts)
      .set({
        cancelScheduledDate: thirtyDaysFromNow,
      })
      .where(and(eq(userAccounts.userId, user.id)));

    // メール送信
    waitUntil(
      sendMail({
        sendTo: [user.email],
        subject: `【${siteConfig.name}】退会手続き完了のお知らせ`,
        type: "react",
        react: DeleteAccountEmail({
          name: user.userAccount.name ?? "",
          deletedAt: DateTime.now()
            .plus({ days: 30 })
            .toFormat("yyyy年MM月dd日 23時59分"),
        }),
      }),
    );

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: {},
    });
    return { ok: true };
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
