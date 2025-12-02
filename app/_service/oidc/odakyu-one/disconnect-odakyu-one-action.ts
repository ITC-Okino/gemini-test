"use server";

import { genericOAuthOdakyuOneProviderId } from "@/core/lib/auth/plugins/generic-oauth-client";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db, userAuthAccounts } from "@/db";
import { and, eq } from "drizzle-orm";
import { isOdakyuOneConnected } from "./is-odakyu-one-connected";

const actionName = "disconnectOdakyuOne";

/**
 * [概要]
 * 小田急ONE ID 連携解除
 */
export async function disconnectOdakyuOne(): Promise<
  | { ok: true }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const user = await checkCurrentUser();
    logServerAction({
      actionName,
      user,
    });

    // 小田急ONE ID 連携済みかどうかを確認
    const isConnected = await isOdakyuOneConnected({ user });
    if (!isConnected) {
      return {
        ok: false,
        cause: {
          title: "小田急ONE ID 連携されていないため解除できませんでした。",
        },
      };
    }

    // 小田急ONE ID 連携解除
    await db
      .delete(userAuthAccounts)
      .where(
        and(
          eq(userAuthAccounts.userId, user.id),
          eq(userAuthAccounts.providerId, genericOAuthOdakyuOneProviderId),
        ),
      );

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: {
        isConnected,
        account: {
          userId: user.id,
          type: "oidc",
          provider: "auth0",
        },
      },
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
