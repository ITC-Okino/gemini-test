"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { afterCreatePaymentSettlements } from "@/app/_service/payment/settlement/after-create-payment-settlements";
import { distributePaymentVolumes } from "@/app/_utils/payment/distribute-payment-volumes";
import { getCardBalance } from "@/core/lib/coupon-system/services/card";
import { useCard } from "@/core/lib/coupon-system/services/card/use";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db, merchantStores, merchants, userAccountCards } from "@/db";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import type { PayMPMActionInput } from "./model";
import { payMPMInputSchema } from "./model";

const actionName = "payMPMAction";

/**
 * MPM 決済を実行するアクションの戻り値の型。
 */
type PayMPMActionResult = {
  isSuccess: boolean;
  hasTimeout: boolean;
  paymentOrderId: string;
};

/**
 * MPM 決済を実行するアクション。
 */
export async function payMPMAction(
  props: PayMPMActionInput,
): Promise<
  | { ok: true; data: PayMPMActionResult }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーが利用者かどうかチェックする
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // props のバリデーション
    const { paymentOrderId, merchantStoreId, volume, shouldUsePoint } = parse(
      payMPMInputSchema,
      props,
    );

    // 決済に必要な情報を取得する
    const [[merchantStore], [card]] = await db.batch([
      db
        .select({
          merchantId: merchantStores.merchantId,
          terminalId: merchantStores.terminalId,
        })
        .from(merchantStores)
        .leftJoin(merchants, eq(merchantStores.merchantId, merchants.id))
        .where(
          and(
            eq(merchantStores.id, merchantStoreId),

            // 店舗自身のステータスチェック
            eq(merchantStores.status, "ACTIVE"),
            eq(merchantStores.published, true),

            // 加盟店のステータスチェック
            eq(merchants.status, "ACTIVE"),
          ),
        )
        .limit(1),
      db
        .select({
          cardNo: userAccountCards.cardNo,
          pinCode: userAccountCards.pinCode,
        })
        .from(userAccountCards)
        .where(and(eq(userAccountCards.userAccountId, user.userAccount.id)))
        .limit(1),
    ]);

    // 決済に必要な情報が問題なく取得できたかどうかチェックする
    if (!merchantStore) {
      throw new Error("店舗情報が存在しません。");
    }
    if (!card) {
      throw new Error("カード情報が存在しません。");
    }

    // カード残高情報を取得する
    const balance = await getCardBalance({
      type: "valuecard",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
    });

    // ポイントと残高を分配する
    const payableVolume = distributePaymentVolumes({
      volume,
      shouldUsePoint,
      volumeBalance: balance.result.valueBalance || 0,
      pointBalance: balance.result.pointBalance || 0,
    });

    // 残高が不足している場合はエラーを返す
    if (!payableVolume) {
      throw new Error("支払いに必要な残高が不足しています。");
    }

    // カードを使用して決済を行う
    const payment = await useCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchantStore.merchantId,
      merchantStoreId: merchantStoreId,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: user.userAccount.id,
      paymentOrderId,
      value: payableVolume.value,
      point: payableVolume.point,
    });

    // 決済成功後の決済精算情報を登録
    if (payment.isSuccess) {
      afterCreatePaymentSettlements({
        transactions: payment.successTransactions,
        paymentAt: payment.payment.tranAt,
      });
    }

    // 必要なデータのみ返却する
    const data: PayMPMActionResult = {
      isSuccess: payment.isSuccess,
      hasTimeout: payment.hasTimeout,
      paymentOrderId: paymentOrderId,
    };

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: data,
    });

    return { ok: true, data };

    // 想定外のエラーが発生したとき
  } catch (e) {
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
