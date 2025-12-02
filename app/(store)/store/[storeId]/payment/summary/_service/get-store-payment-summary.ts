import { siteConfig } from "@/app/_config/site-config";
import { db } from "@/db";
import {
  PaymentStatusEnum,
  type PaymentType,
  PaymentTypeEnum,
} from "@/db/enum";
import {
  merchantCouponUsages,
  paymentTransactions,
  payments,
} from "@/db/schema";
import { and, between, count, eq, inArray, sum } from "drizzle-orm";

type GetStoreSummaryParams = {
  storeId: string;
  from: Date;
  to: Date;
};

type StoreSummary = {
  result: {
    title: string;
    type: PaymentType;
    amount: number;
    count: number;
  }[];
  totalAmount: number;
  totalCount: number;
};

/**
 * 店舗の取引集計を取得する
 */
export async function getStorePaymentSummary({
  storeId,
  from,
  to,
}: GetStoreSummaryParams): Promise<StoreSummary> {
  const [typeResults, [merchantCouponUsageResults]] = await db.batch([
    // 各取引種別の集計
    db
      .select({
        type: payments.type,
        value: sum(payments.price).mapWith(Number),
        count: count(payments.id),
      })
      .from(payments)
      .where(
        and(
          eq(payments.merchantStoreId, storeId),
          eq(payments.status, PaymentStatusEnum.SUCCESS),
          between(payments.tranAt, from, to),
          inArray(payments.type, [
            PaymentTypeEnum.USE,
            PaymentTypeEnum.USE_CANCEL,
            PaymentTypeEnum.CHARGE,
            PaymentTypeEnum.CHARGE_CANCEL,
            PaymentTypeEnum.RETURN,
          ]),
        ),
      )
      .groupBy(payments.type),

    // クーポン割引の集計
    db
      .select({
        value: sum(merchantCouponUsages.discountAmount).mapWith(Number),
        count: count(merchantCouponUsages.id),
      })
      .from(payments)
      .innerJoin(
        paymentTransactions,
        eq(payments.id, paymentTransactions.paymentId),
      )
      .innerJoin(
        merchantCouponUsages,
        eq(paymentTransactions.merchantCouponUsageId, merchantCouponUsages.id),
      )
      .where(
        and(
          eq(payments.merchantStoreId, storeId),
          eq(payments.status, PaymentStatusEnum.SUCCESS),
          between(payments.tranAt, from, to),
          eq(payments.type, PaymentTypeEnum.MERCHANT_COUPON_USE),
        ),
      ),
  ]);

  // 各取引種別の結果を取得
  const getResultByType = (type: PaymentType) =>
    typeResults.find((result) => result.type === type) ?? {
      value: 0,
      count: 0,
    };

  const sales = getResultByType(PaymentTypeEnum.USE);
  const refunds = getResultByType(PaymentTypeEnum.RETURN);
  const useCanceled = getResultByType(PaymentTypeEnum.USE_CANCEL);
  const charges = getResultByType(PaymentTypeEnum.CHARGE);
  const chargesCanceled = getResultByType(PaymentTypeEnum.CHARGE_CANCEL);

  const baseResults = [
    {
      title: "売上",
      type: PaymentTypeEnum.USE,
      amount: sales.value,
      count: sales.count,
    },
    {
      title: "返金",
      type: PaymentTypeEnum.RETURN,
      amount: refunds.value + useCanceled.value,
      count: refunds.count + useCanceled.count,
    },
    {
      title: "クーポン割引",
      type: PaymentTypeEnum.MERCHANT_COUPON_USE,
      amount: merchantCouponUsageResults.value || 0,
      count: merchantCouponUsageResults.count || 0,
    },
  ];

  // operationModeがpoint以外の場合のみチャージ関連の項目を追加
  const result =
    siteConfig.operationMode !== "point"
      ? [
          ...baseResults.slice(0, 2),
          {
            title: "チャージ受付",
            type: PaymentTypeEnum.CHARGE,
            amount: charges.value,
            count: charges.count,
          },
          {
            title: "チャージ取消",
            type: PaymentTypeEnum.CHARGE_CANCEL,
            amount: chargesCanceled.value,
            count: chargesCanceled.count,
          },
          baseResults[2],
        ]
      : baseResults;

  // 金額を加算する ... (売上 - 返金) - (チャージ - チャージ取り消し)
  const totalAmount = result.reduce((acc, curr) => {
    // チャージと返金はマイナスにする
    if (
      curr.type === PaymentTypeEnum.CHARGE ||
      curr.type === PaymentTypeEnum.RETURN
    ) {
      return acc - curr.amount;
    }

    // クーポン割引は計算に含めない
    if (curr.type === PaymentTypeEnum.MERCHANT_COUPON_USE) {
      return acc;
    }

    // 売り上げとチャージ取り消しは加算する
    return acc + curr.amount;
  }, 0);

  // 件数を加算する
  const totalCount = result.reduce((acc, curr) => acc + curr.count, 0);

  return {
    result,
    totalAmount,
    totalCount,
  };
}
