"use server";

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { sendPaymentProcessStatus } from "@/app/_service/payment/send-payment-process-status";
import { afterCreatePaymentSettlements } from "@/app/_service/payment/settlement/after-create-payment-settlements";
import { distributePaymentVolumes } from "@/app/_utils/payment/distribute-payment-volumes";
import { isInactivePaymentOrder } from "@/app/_utils/payment/is-inactive-payment-order";
import { useMerchant } from "@/core/lib/coupon-system/services/merchant/use";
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
import { getUserAccountCardBalance } from "../../../_service/get-user-account-card-balance";
import { type PayCPMActionInput, payCPMInputSchema } from "./model";

const actionName = "payCPMAction";

/**
 * CPM 決済を実行するアクションの戻り値の型。
 */
type PayCPMActionResult = {
  isSuccess: boolean;
  hasTimeout: boolean;
  paymentOrderId: string;
};

/**
 * CPM 決済を実行するアクション。
 */
export async function payCPMAction(
  props: PayCPMActionInput,
): Promise<
  | { ok: true; data: PayCPMActionResult }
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
    const { storeId, volume, cardToken } = parse(payCPMInputSchema, props);

    // 決済情報を取得する
    const paymentOrderResult = await getPaymentOrder({ storeId, cardToken });
    const paymentOrder = paymentOrderResult.data;

    // 決済情報が不正な場合はエラーを返す
    if (isInactivePaymentOrder(paymentOrderResult) || !paymentOrder) {
      throw new Error("決済番号が不正です。");
    }

    // 決済情報を変数に格納する
    paymentOrderId = paymentOrder.id;
    paymentUserAccountId = paymentOrder.userAccount.id;

    // 決済が開始されたことを通知する
    waitUntil(
      sendPaymentProcessStatus({
        paymentType: "PAY",
        paymentStatus: "PROCESSING",
        paymentOrderId,
        paymentUserAccountId,
      }),
    );

    // トークン作成者のポイントと残高を取得する
    const balance = await getUserAccountCardBalance({ cardToken });

    // ポイントと残高を分配する
    const payableVolume = distributePaymentVolumes({
      volume,
      volumeBalance: balance.result.valueBalance || 0,
      pointBalance: balance.result.pointBalance || 0,
      shouldUsePoint: paymentOrder.paymentOrderToken.shouldUsePoint,
    });

    // 残高が不足している場合はエラーを返す
    if (!payableVolume) {
      throw new Error("支払いに必要な残高が不足しています。: ");
    }

    // カードを使用して決済を行う
    const payment = await useMerchant({
      type: "valuegateway",
      methodType: "CPM",
      cardToken,
      merchantId: user.store.merchantId,
      merchantStoreId: user.store.id,
      merchantStoreTerminalId: user.store.terminalId,
      userAccountId: paymentOrder.userAccount.id,
      paymentOrderId: paymentOrder.id,
      paymentOrderTokenId: paymentOrder.paymentOrderToken.id,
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
    const data: PayCPMActionResult = {
      isSuccess: payment.isSuccess,
      hasTimeout: payment.hasTimeout,
      paymentOrderId: paymentOrderId,
    };

    // 決済情報を送信する
    waitUntil(
      sendPaymentProcessStatus({
        paymentType: "PAY",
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
      // 決済が失敗したことを通知する
      sendPaymentProcessStatus({
        paymentType: "PAY",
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
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    throw e;
  }
}
