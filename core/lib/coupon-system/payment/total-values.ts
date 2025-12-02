import type { paymentTransactions } from "@/db";

export type PaymentTotalValueInput = Partial<
  Pick<
    (typeof paymentTransactions)["$inferSelect"],
    | "valueUsed"
    | "valueCharged"
    | "valueIncentive"
    | "valueBalance"
    | "pointUsed"
    | "pointCharged"
    | "pointIncentive"
    | "pointBalance"
  > & { allChangedValue: number }
>;

type NonNullableObjects<T> = { [K in keyof T]-?: NonNullable<T[K]> };
export type PaymentTotalValue = NonNullableObjects<PaymentTotalValueInput>;

/**
 * 決済の合計値を計算する。
 *
 * @param transactions 決済詳細の配列
 * @returns 決済の合計値
 */
export function calcPaymentTotalValue(transactions: PaymentTotalValueInput[]) {
  const total = transactions.reduce<PaymentTotalValue>(
    (prev, current) => ({
      valueUsed: prev.valueUsed + (current.valueUsed || 0),
      valueCharged: prev.valueCharged + (current.valueCharged || 0),
      valueIncentive: prev.valueIncentive + (current.valueIncentive || 0),
      valueBalance: prev.valueBalance + (current.valueBalance || 0),
      pointUsed: prev.pointUsed + (current.pointUsed || 0),
      pointCharged: prev.pointCharged + (current.pointCharged || 0),
      pointIncentive: prev.pointIncentive + (current.pointIncentive || 0),
      pointBalance: prev.pointBalance + (current.pointBalance || 0),
      allChangedValue: 0, // 後で計算するので一時的に0を設定
    }),
    {
      valueUsed: 0,
      valueCharged: 0,
      valueIncentive: 0,
      valueBalance: 0,
      pointUsed: 0,
      pointCharged: 0,
      pointIncentive: 0,
      pointBalance: 0,
      allChangedValue: 0,
    },
  );

  total.allChangedValue =
    total.valueUsed +
    total.valueCharged +
    total.valueIncentive +
    total.pointCharged +
    total.pointUsed +
    total.pointIncentive;

  return total;
}
