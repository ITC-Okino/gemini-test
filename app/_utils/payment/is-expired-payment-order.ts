import { DateTime } from "@/core/lib/date";

/**
 * [概要]
 * 指定された paymentOrder が作成から 30分 経過しているかどうかをチェックする。
 */
export function isExpiredPaymentOrder(createdAt: Date) {
  return createdAt < DateTime.now().minus({ minutes: 30 }).toJSDate();
}
