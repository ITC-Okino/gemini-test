import { type TransactionType, db, paymentOrders } from "@/db";

/**
 * 決済番号を作成する。
 */
export function createPaymentOrder(props: {
  transaction?: TransactionType;
  userAccountId: string;
}) {
  return (props.transaction || db)
    .insert(paymentOrders)
    .values({ userAccountId: props.userAccountId })
    .returning({ id: paymentOrders.id })
    .get();
}
