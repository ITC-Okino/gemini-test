"use server";

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { afterCreatePaymentSettlements } from "@/app/_service/payment/settlement/after-create-payment-settlements";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
import { returnMerchant } from "@/core/lib/coupon-system/services/merchant/return";
import { useCancelMerchant } from "@/core/lib/coupon-system/services/merchant/useCancel";
import { ForbiddenError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db, merchantStores, paymentTransactions, payments } from "@/db";
import { PaymentTransactionTypeEnum } from "@/db/schema/payment.enum";
import { and, eq } from "drizzle-orm";
import { parse } from "valibot";
import type { ReturnPaymentActionInput } from "./model";
import { returnPaymentInputSchema } from "./model";

const actionName = "returnPaymentAction";

/**
 * 返金 決済を実行するアクションの戻り値の型。
 */
type ReturnPaymentActionResult = {
  isSuccess: boolean;
  paymentId?: string;
};

/**
 * 返金 決済を実行するアクション。
 */
export async function returnPaymentAction(
  props: ReturnPaymentActionInput,
): Promise<
  | { ok: true; data: ReturnPaymentActionResult }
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

    // props のバリデーション
    const { paymentId, storeId } = parse(returnPaymentInputSchema, props);

    // 返金対象の決済情報とトランザクション情報を取得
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
      .where(
        and(
          eq(payments.id, paymentId), // 利用のVALUEまたはPOINTのレコードが取得される想定
        ),
      );

    if (!transactions.length) {
      throw new Error("決済情報が存在しません。");
    }

    // トランザクションタイプごとに分類
    const valueTransaction = transactions.find(
      (t) => t.type === PaymentTransactionTypeEnum.VALUE,
    );
    const pointTransaction = transactions.find(
      (t) => t.type === PaymentTransactionTypeEnum.POINT,
    );

    // 支払い注文IDを作成する
    function createPaymentOrderId(payment: { userAccountId: string | null }) {
      if (!payment.userAccountId) {
        throw new Error("決済情報にユーザー情報が存在しません。");
      }
      return createPaymentOrder({
        userAccountId: payment.userAccountId,
      }).then((order) => order.id);
    }

    let result: Awaited<ReturnType<typeof returnMerchant>>;

    // 現金のみ
    if (valueTransaction && !pointTransaction) {
      const payment = valueTransaction.payment;
      result = await returnMerchant({
        type: "valuegateway",
        methodType: null,
        merchantId: user.store.merchantId,
        merchantStoreId: storeId,
        merchantStoreTerminalId: user.store.terminalId,
        userAccountId: payment.userAccountId || "",
        paymentOrderId: await createPaymentOrderId(payment),
        referencePaymentId: payment.id,
        referenceTransactionId: valueTransaction.id,
        targetReqNo: valueTransaction.reqNo,
        volume: valueTransaction.volume ?? 0,
        volumeType: "VALUE",
      });

      // ポイントのみ or 現金 + ポイント
    } else if (pointTransaction) {
      const payment = pointTransaction.payment;
      result = await useCancelMerchant({
        type: "valuegateway",
        methodType: null,
        merchantId: user.store.merchantId,
        merchantStoreId: storeId,
        merchantStoreTerminalId: user.store.terminalId,
        userAccountId: payment.userAccountId || "",
        paymentOrderId: await createPaymentOrderId(payment),
        referencePaymentId: payment.id,
        valueReferenceTransactionId: valueTransaction?.id,
        valueTargetReqNo: valueTransaction?.reqNo,
        pointReferenceTransactionId: pointTransaction.id,
        pointTargetReqNo: pointTransaction.reqNo,
        point: pointTransaction.volume || 0, // ポイント処理
        value: valueTransaction?.volume || 0, // 現金処理
      });
    } else {
      throw new Error("決済詳細情報が不正です。");
    }

    // 決済成功後の決済精算情報を登録
    if (result.isSuccess) {
      afterCreatePaymentSettlements({
        transactions: result.successTransactions,
        paymentAt: result.payment.tranAt,
      });
    }

    // 必要なデータのみ返却する
    const data: ReturnPaymentActionResult = {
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
