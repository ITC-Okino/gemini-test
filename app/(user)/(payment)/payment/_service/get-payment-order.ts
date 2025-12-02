import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { db, paymentOrders, payments } from "@/db";
import { and, desc, eq } from "drizzle-orm";
import { isExpiredPaymentOrder } from "../../../../_utils/payment/is-expired-payment-order";

/**
 * [概要]
 * ログインしているユーザーの paymentOrder を id を指定して取得する。
 */
export async function getPaymentOrder(props: { paymentOrderId: string }) {
  // ログインしているユーザーの情報を取得する
  const user = await checkUserWithAccount();
  const userAccount = user.userAccount;

  // 決済済みの paymentOrder が存在するかチェックする
  const [[paymentOrder], [latestPaymentOrder]] = await db.batch([
    db
      .select({
        id: paymentOrders.id,
        createdAt: paymentOrders.createdAt,
        payment: {
          id: payments.id,
        },
      })
      .from(paymentOrders)
      .leftJoin(payments, eq(payments.paymentOrderId, paymentOrders.id))
      .where(
        and(
          eq(paymentOrders.id, props.paymentOrderId),
          eq(paymentOrders.userAccountId, userAccount.id),
        ),
      )
      .limit(1),

    db
      .select({ id: paymentOrders.id })
      .from(paymentOrders)
      .where(and(eq(paymentOrders.userAccountId, userAccount.id)))
      .orderBy(desc(paymentOrders.createdAt))
      .limit(1),
  ]);

  return {
    data: paymentOrder || null,

    // 決済済みかどうか
    isPaid: !!paymentOrder && !!paymentOrder.payment,

    // 作成から 30分 経過しているかどうかをチェックする
    isExpired: !!paymentOrder && isExpiredPaymentOrder(paymentOrder.createdAt),

    // 最新の paymentOrder かどうかをチェックする
    isLatest:
      !!paymentOrder &&
      !!latestPaymentOrder &&
      paymentOrder.id === latestPaymentOrder.id,
  };
}

/**
 * PaymentOrder を取得した結果の型。
 */
export type getPaymentOrderType = Awaited<ReturnType<typeof getPaymentOrder>>;
