import { isExpiredPaymentOrder } from "@/app/_utils/payment/is-expired-payment-order";
import {
  db,
  paymentOrderTokens,
  paymentOrders,
  payments,
  userAccounts,
} from "@/db";
import { aliasedTable, eq } from "drizzle-orm";
import { checkStoreUserAccess } from "../../../(auth)/_services/get-store-user-access";

/**
 * 決済情報を取得する。
 */
export async function getPaymentOrder(props: {
  storeId: string;
  cardToken: string;
}) {
  // 店舗アカウントを確認
  await checkStoreUserAccess(props.storeId);

  // paymentOrder に紐づく payment と paymentOrderToken に紐づく payment を分離して取得するためのエイリアス
  const paymentByPaymentOrder = aliasedTable(payments, "paymentByPaymentOrder");

  // 決済トークンから決済情報を取得
  const paymentOrderToken = await db
    .select({
      id: paymentOrderTokens.id,
      shouldUsePoint: paymentOrderTokens.shouldUsePoint,
      payment: {
        id: payments.id,
      },
      paymentOrder: {
        id: paymentOrders.id,
        createdAt: paymentOrders.createdAt,
      },
      paymentByPaymentOrder: {
        id: paymentByPaymentOrder.id,
      },
      userAccount: {
        id: userAccounts.id,
        cancelScheduledDate: userAccounts.cancelScheduledDate,
      },
    })
    .from(paymentOrderTokens)

    // paymentOrderToken に紐づく payment を取得する（paymentOrderTokenId は Unique であるため、必ず１つ）
    .leftJoin(payments, eq(paymentOrderTokens.id, payments.paymentOrderTokenId))

    // paymentOrderToken に紐づく paymentOrder を取得する
    .innerJoin(
      paymentOrders,
      eq(paymentOrderTokens.paymentOrderId, paymentOrders.id),
    )

    // paymentOrder に紐づく payment を取得する（payments.paymentOrderId は Unique であるため、必ず１つ）
    .leftJoin(
      paymentByPaymentOrder,
      eq(paymentOrders.id, paymentByPaymentOrder.paymentOrderId),
    )

    // paymentOrder に紐づく userAccount を取得する
    .innerJoin(userAccounts, eq(paymentOrders.userAccountId, userAccounts.id))

    // 条件を指定して取得する
    .where(eq(paymentOrderTokens.cardToken, props.cardToken))
    .limit(1)
    .get();

  // 決済トークンから取得できた PaymentOrder を返す
  const paymentOrder = paymentOrderToken?.paymentOrder;
  return {
    data: paymentOrder
      ? {
          ...paymentOrder,
          payment: paymentOrderToken.paymentByPaymentOrder,
          userAccount: paymentOrderToken.userAccount,
          paymentOrderToken: {
            id: paymentOrderToken.id,
            shouldUsePoint: paymentOrderToken.shouldUsePoint,
            payment: paymentOrderToken.payment,
          },
        }
      : null,

    // 決済済みかどうか
    isPaid:
      !!paymentOrder &&
      (!!paymentOrderToken.payment ||
        !!paymentOrderToken.paymentByPaymentOrder),

    // 作成から 30分 経過しているかどうかをチェックする
    isExpired: !!paymentOrder && isExpiredPaymentOrder(paymentOrder.createdAt),
  };
}
