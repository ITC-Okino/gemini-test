"use server";

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { siteConfig } from "@/app/_config/site-config";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { logServerActionError } from "@/core/lib/logger/log-server-action";
import { sendMail } from "@/core/lib/mail/send-mail";
import {
  db,
  merchantStores,
  paymentOrders,
  payments,
  userAccounts,
  users,
} from "@/db";
import PaymentReceiptEmail from "@/emails/user/payment-receipt";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  SendPaymentReceiptMailModel,
  type SendPaymentReceiptMailModelType,
} from "./model";

const actionName = "sendPaymentReceiptEmailAction";

/**
 * レシートをメール送信するメインアクション。
 */
export async function sendPaymentReceiptEmailAction(props: {
  data: SendPaymentReceiptMailModelType;
}): Promise<{ ok: true } | { ok: false; cause: ErrorResponseBody }> {
  try {
    // ユーザーの認証チェック
    const user = await checkStoreUserAccess(props.data.storeId);

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = parse(SendPaymentReceiptMailModel, props.data);

    const payment = await db
      .select({
        id: payments.id,
        paymentOrderId: paymentOrders.id,
        price: payments.price,
        tranAt: payments.tranAt,
        store: {
          name: merchantStores.name,
        },
        payerUser: {
          email: users.email,
        },
        payerUserAccount: {
          name: userAccounts.name,
        },
      })
      .from(payments)
      .innerJoin(
        merchantStores,
        eq(merchantStores.id, payments.merchantStoreId),
      )
      .innerJoin(paymentOrders, eq(paymentOrders.id, payments.paymentOrderId))
      .innerJoin(userAccounts, eq(userAccounts.id, paymentOrders.userAccountId))
      .innerJoin(users, eq(users.id, userAccounts.userId))
      .where(eq(payments.id, parsed.paymentId))
      .limit(1)
      .get();

    // 値が存在しない場合はエラー
    if (!payment || !payment.payerUser.email) {
      throw new Error("Payment not found");
    }

    // メール送信
    await sendMail({
      sendTo: [payment.payerUser.email],
      subject: `【${siteConfig.name}】ご利用のお知らせ`,
      type: "react",
      react: PaymentReceiptEmail({
        date: payment.tranAt,
        price: payment.price,
        storeName: payment.store.name,
        payerName: payment.payerUserAccount.name,
        detailsUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/history/use/${payment.paymentOrderId}`,
      }),
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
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

    // その他のエラー
    throw e;
  }
}
