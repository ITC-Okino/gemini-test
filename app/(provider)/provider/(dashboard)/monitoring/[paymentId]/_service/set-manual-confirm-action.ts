"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { isSuperUser } from "@/core/lib/role/utils";
import { db, paymentErrorHandlings } from "@/db";
import { eq } from "drizzle-orm";
import { forbidden } from "next/navigation";
import { parse } from "valibot";
import {
  SetManualConfirmModel,
  type SetManualConfirmModelType,
} from "./models";

const actionName = "setManualConfirmAction";

/**
 * [概要]
 * エラーについて確認済みのフラグを更新する。また、メモも残すことができる。
 *
 */
export async function setManualConfirmAction(props: {
  data: SetManualConfirmModelType;
}): Promise<
  | { ok: true; data: { name: string; id: string } }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  const user = await checkCurrentUser();
  // アクセス権のチェック。スーパーユーザーのみ
  if (!isSuperUser(user)) {
    forbidden();
  }

  try {
    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(SetManualConfirmModel, props.data);

    if (parsed.paymentTransactionErrorHandlings === null) {
      await db
        .update(paymentErrorHandlings)
        .set({
          manualConfirmed: null,
          manualConfirmedMemo: null,
          manualConfirmedAt: null,
        })
        .where(eq(paymentErrorHandlings.paymentId, parsed.id));
    } else {
      await db
        .insert(paymentErrorHandlings)
        .values({
          paymentId: parsed.id,
          manualConfirmed:
            parsed.paymentTransactionErrorHandlings.manualConfirmed,
          manualConfirmedMemo:
            parsed.paymentTransactionErrorHandlings.manualConfirmedMemo,
          manualConfirmedAt: parsed.paymentTransactionErrorHandlings
            .manualConfirmed
            ? new Date()
            : null,
        })
        .onConflictDoUpdate({
          target: paymentErrorHandlings.paymentId,
          set: {
            manualConfirmed:
              parsed.paymentTransactionErrorHandlings.manualConfirmed,
            manualConfirmedMemo:
              parsed.paymentTransactionErrorHandlings.manualConfirmedMemo,
            manualConfirmedAt: parsed.paymentTransactionErrorHandlings
              .manualConfirmed
              ? new Date()
              : null,
          },
        });
    }
    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: parsed,
    });
    return {
      ok: true,
      data: { name: "決済詳細マニュアル確認", id: parsed.id },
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
