"use server";

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { afterCreatePaymentSettlements } from "@/app/_service/payment/settlement/after-create-payment-settlements";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
import { chargeCancelMerchant } from "@/core/lib/coupon-system/services/merchant/chargeCancel";
import { ForbiddenError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { paymentTransactions, payments } from "@/db";
import { db, merchantStores } from "@/db";
import { PaymentTransactionTypeEnum } from "@/db/schema/payment.enum";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import type { ChargeCancelPaymentActionInput } from "./model";
import { chargeCancelPaymentInputSchema } from "./model";

const actionName = "chargeCancelPaymentAction";

/**
 * チャージ取消 決済を実行するアクションの戻り値の型。
 */
type ChargeCancelPaymentActionResult = {
  isSuccess: boolean;
  paymentId?: string;
};

/**
 * チャージ取消 決済を実行するアクション。
 */
export async function chargeCancelPaymentAction(
  props: ChargeCancelPaymentActionInput,
): Promise<
  | { ok: true; data: ChargeCancelPaymentActionResult }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーが店舗利用者かどうかチェックする
    const user = await checkStoreUserAccess(props.storeId);

    logServerAction({
      actionName,
      params: props,
      user,
    });

    //props のバリデーション
    const { paymentId, storeId } = parse(chargeCancelPaymentInputSchema, props);

    // チャージ取消に必要な情報を取得する
    // チャージ取消対象の決済情報とトランザクション情報を取得
    const transactions = await db
      .select({
        id: paymentTransactions.id,
        reqNo: paymentTransactions.reqNo,
        type: paymentTransactions.type,
        volume: paymentTransactions.volume,
        payment: {
          id: payments.id,
          userAccountId: payments.userAccountId,
        },
      })
      .from(payments)
      .innerJoin(
        merchantStores,
        eq(payments.merchantStoreId, merchantStores.id),
      )
      .innerJoin(
        paymentTransactions,
        eq(payments.id, paymentTransactions.paymentId),
      )
      .where(and(eq(payments.id, paymentId)));

    if (transactions.length === 0) {
      throw new Error("決済情報が存在しません。");
    }

    // トランザクションタイプごとに分類
    const valueTransaction = transactions.find(
      (t) => t.type === PaymentTransactionTypeEnum.VALUE,
    );
    if (!valueTransaction) {
      throw new Error("チャージ取消は VALUE の取引のみ可能です。");
    }

    // 支払い注文IDを作成する
    function createPaymentOrderId(payment: { userAccountId: string | null }) {
      if (!payment.userAccountId) {
        throw new Error("決済情報にユーザー情報が存在しません。");
      }
      return createPaymentOrder({
        userAccountId: payment.userAccountId,
      }).then((order) => order.id);
    }

    const payment = valueTransaction.payment;

    // チャージ取消は仕様上、現金のみを想定
    const result = await chargeCancelMerchant({
      type: "valuegateway",
      methodType: null,
      merchantId: user.store.merchantId,
      merchantStoreId: storeId,
      merchantStoreTerminalId: user.store.terminalId,
      userAccountId: payment.userAccountId || "",
      referencePaymentId: payment.id,
      referenceTransactionId: valueTransaction.id,
      targetReqNo: valueTransaction.reqNo,
      volume: valueTransaction.volume || 0,
      volumeType: PaymentTransactionTypeEnum.VALUE,
      paymentOrderId: await createPaymentOrderId(payment),
    });

    // 決済成功後の決済精算情報を登録
    if (result.isSuccess) {
      afterCreatePaymentSettlements({
        transactions: result.successTransactions,
        paymentAt: result.payment.tranAt,
      });
    }

    // 必要なデータのみ返却する
    const data: ChargeCancelPaymentActionResult = {
      isSuccess: result.isSuccess,
      paymentId: result.payment.id,
    };

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: data,
    });

    return { ok: true, data };

    // エラーが発生したとき
  } catch (e) {
    if (e instanceof ForbiddenError) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: e.message,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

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
