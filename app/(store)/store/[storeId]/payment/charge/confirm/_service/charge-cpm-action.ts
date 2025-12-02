"use server";

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { sendPaymentProcessStatus } from "@/app/_service/payment/send-payment-process-status";
import { afterCreatePaymentSettlements } from "@/app/_service/payment/settlement/after-create-payment-settlements";
import { isInactivePaymentOrder } from "@/app/_utils/payment/is-inactive-payment-order";
import { chargeMerchant } from "@/core/lib/coupon-system/services/merchant/charge";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { waitUntil } from "@vercel/functions";
import { parse } from "valibot";
import { getPaymentOrder } from "../../../_service/get-payment-order";
import { type ChargeCPMActionInput, chargeCPMInputSchema } from "./model";

const actionName = "chargeCPMAction";

/**
 * MPM 決済を実行するアクションの戻り値の型。
 */
type ChargeCPMActionResult = {
  isSuccess: boolean;
  hasTimeout: boolean;
  paymentOrderId: string;
};

/**
 * MPM 決済を実行するアクション。
 */
export async function chargeCPMAction(
  props: ChargeCPMActionInput,
): Promise<
  | { ok: true; data: ChargeCPMActionResult }
  | { ok: false; cause: ErrorResponseBody }
> {
  let paymentOrderId: string | undefined;
  let paymentUserAccountId: string | undefined;

  try {
    // ユーザーが利用者かどうかチェックする
    const user = await checkStoreUserAccess(props.storeId, {
      checkPublished: true,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // props のバリデーション
    const { storeId, volume, cardToken } = parse(chargeCPMInputSchema, props);

    // 決済情報を取得する
    const paymentOrderResult = await getPaymentOrder({ storeId, cardToken });
    const paymentOrder = paymentOrderResult.data;

    // 決済情報が不正な場合はエラーを返す
    if (isInactivePaymentOrder(paymentOrderResult) || !paymentOrder) {
      throw new Error("決済番号が不正です。");
    }

    // 決済した利用者が退会予定の場合はエラーを返す
    if (paymentOrder.userAccount.cancelScheduledDate) {
      throw new Error("決済した利用者が退会予定です。");
    }

    // 決済情報を変数に格納する
    paymentOrderId = paymentOrder.id;
    paymentUserAccountId = paymentOrder.userAccount.id;

    // 決済が開始されたことを通知する
    waitUntil(
      sendPaymentProcessStatus({
        paymentType: "CHARGE",
        paymentStatus: "PROCESSING",
        paymentOrderId,
        paymentUserAccountId,
      }),
    );

    // カードを使用して決済を行う
    const payment = await chargeMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: user.store.merchantId,
      merchantStoreId: user.store.id,
      merchantStoreTerminalId: user.store.terminalId,
      userAccountId: paymentOrder.userAccount.id,
      paymentOrderId: paymentOrder.id,
      paymentOrderTokenId: paymentOrder.paymentOrderToken.id,
      value: volume,
    });

    // 決済成功後の決済精算情報を登録
    if (payment.isSuccess) {
      afterCreatePaymentSettlements({
        transactions: payment.successTransactions,
        paymentAt: payment.payment.tranAt,
      });
    }

    // 必要なデータのみ返却する
    const data: ChargeCPMActionResult = {
      isSuccess: payment.isSuccess,
      hasTimeout: payment.hasTimeout,
      paymentOrderId: paymentOrder.id,
    };

    // 決済情報を送信する
    waitUntil(
      sendPaymentProcessStatus({
        paymentType: "CHARGE",
        paymentStatus: payment.isSuccess ? "SUCCESS" : "FAILED",
        paymentHasTimeout: payment.hasTimeout,
        paymentOrderId,
        paymentUserAccountId,
      }),
    );

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: data,
    });

    return { ok: true, data };

    // 想定外のエラーが発生したとき
  } catch (e) {
    if (paymentOrderId && paymentUserAccountId) {
      // 決済が正常に終了しなかったことを通知する
      sendPaymentProcessStatus({
        paymentType: "CHARGE",
        paymentStatus: "UNEXPECTED_ERROR",
        paymentOrderId,
        paymentUserAccountId,
        paymentErrorMessage:
          e instanceof Error ? e.message : errorMessages.SERVER_RESPONSE_ERROR,
      });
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
          description: e.message || errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    throw e;
  }
}
