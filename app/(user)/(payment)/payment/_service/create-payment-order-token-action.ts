"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { isInactivePaymentOrder } from "@/app/_utils/payment/is-inactive-payment-order";
import { tokenization } from "@/core/lib/coupon-system/services/merchant/tokenization";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db, paymentOrderTokens, userAccountCards } from "@/db";
import { eq } from "drizzle-orm";
import { getPaymentOrder } from "./get-payment-order";

const actionName = "createPaymentOrderTokenAction";

/**
 * 決済トークンを作成した結果。
 */
export type CreatePaymentOrderTokenReturnType = {
  id: string;
  cardToken: string;
  shouldUsePoint: boolean;
};

/**
 * [概要]
 * 決済トークンの作成。
 */
export async function createPaymentOrderTokenAction(props: {
  paymentOrderId: string;
  shouldUsePoint?: boolean;
}): Promise<
  | { ok: true; data: CreatePaymentOrderTokenReturnType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 決済に必要な情報を取得する
    const [card, paymentOrder] = await Promise.all([
      // 利用者アカウントのカード情報を取得する
      db
        .select({ cardNo: userAccountCards.cardNo })
        .from(userAccountCards)
        .where(eq(userAccountCards.userAccountId, user.userAccount.id))
        .limit(1)
        .get(),

      // 決済番号を取得する
      getPaymentOrder({ paymentOrderId: props.paymentOrderId }),
    ]);

    // 決済に必要な情報が足りない場合はエラー
    if (!card) {
      throw new Error("ユーザーのカード情報が存在しません");
    }

    if (isInactivePaymentOrder(paymentOrder)) {
      return {
        ok: false,
        cause: {
          title: "決済トークンを作成できません",
          description: "決済番号が無効です。最初から決済をやり直してください。",
        },
      };
    }

    // 決済トークンを作成する
    const cardToken = await tokenization({
      type: "valuegateway-token",
      cardNo: card.cardNo,
    });

    // 決済トークンを作成する
    const result = await db
      .insert(paymentOrderTokens)
      .values({
        paymentOrderId: paymentOrder.data.id,
        cardNo: card.cardNo,
        cardToken: cardToken.result.token,
        shouldUsePoint: props.shouldUsePoint,
      })
      .returning({
        id: paymentOrderTokens.id,
        cardToken: paymentOrderTokens.cardToken,
        shouldUsePoint: paymentOrderTokens.shouldUsePoint,
        createdAt: paymentOrderTokens.createdAt,
      })
      .get();

    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: {
        id: result.id,
        cardToken: result.cardToken,
        shouldUsePoint: result.shouldUsePoint ?? false,
      },
    };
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
