import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { maxSearchDays } from "@/core/lib/date/constants";
import { validateDateRange } from "@/core/lib/date/validate-date-ranges";
import { db, merchantCouponUsages, paymentTransactions, payments } from "@/db";
import {
  PaymentStatusEnum,
  type PaymentType,
  PaymentTypeEnum,
} from "@/db/enum";
import { and, desc, eq, gte, inArray, lte } from "drizzle-orm";

/**
 * [概要]
 * UIでの決済方法の種別
 *
 * - USE: 売上
 * - CHARGE: チャージ
 * - CHARGE_CANCEL: チャージキャンセル
 * - RETURN: 返金
 * - MERCHANT_COUPON_USE: 提示型クーポン
 */
export type FilterType =
  | "USE"
  | "CHARGE"
  | "CHARGE_CANCEL"
  | "RETURN"
  | "MERCHANT_COUPON_USE";

/**
 * [概要]
 * 決済種別でのフィルタリング条件を生成する
 *
 * [詳細]
 * - 指定された決済種別に基づいてSQLの条件式を生成する
 * - 決済種別が未指定の場合は全タイプの条件式を返す
 * - 決済種別が指定された場合はOR条件で結合した条件式を返す
 */
function generatePaymentTypeFilterCondition(types: FilterType[] | undefined) {
  if (!types || types.length === 0) {
    return inArray(payments.type, [
      "USE",
      "CHARGE",
      "CHARGE_CANCEL",
      "RETURN",
      "USE_CANCEL",
      "MERCHANT_COUPON_USE",
    ]);
  }

  const paymentTypes: PaymentType[] = [];
  for (const type of types) {
    switch (type) {
      case "USE":
        paymentTypes.push(PaymentTypeEnum.USE);
        break;
      case "CHARGE":
        paymentTypes.push(PaymentTypeEnum.CHARGE);
        break;
      case "CHARGE_CANCEL":
        paymentTypes.push(PaymentTypeEnum.CHARGE_CANCEL);
        break;
      case "RETURN":
        paymentTypes.push(PaymentTypeEnum.USE_CANCEL);
        paymentTypes.push(PaymentTypeEnum.RETURN);
        break;
      case "MERCHANT_COUPON_USE":
        paymentTypes.push(PaymentTypeEnum.MERCHANT_COUPON_USE);
        break;
    }
  }

  return inArray(payments.type, paymentTypes);
}

/**
 * 日付範囲の条件を生成する
 */
function generateDateRangeCondition(from: Date, to: Date) {
  // 日付の範囲指定の条件を生成
  return and(gte(payments.tranAt, from), lte(payments.tranAt, to));
}

type ListPaymentHistoriesProps = {
  storeId: string;
  filter: {
    types?: FilterType[]; // 決済方法の種別でのフィルタリング
    from: Date; // 開始日
    to: Date; // 終了日
  };
};

/**
 * 決済履歴一覧を返す
 */
export async function listPaymentHistories({
  storeId,
  filter,
}: ListPaymentHistoriesProps) {
  // 店舗のユーザーチェック・取得
  const user = await checkStoreUserAccess(storeId);

  // 期間フィルターのバリデーション
  validateDateRange({
    from: filter.from,
    to: filter.to,
    maxSearchDays: maxSearchDays,
  });

  // 検索条件を作成
  const whereClause = and(
    // 店舗のpaymentIdと一致する決済情報を取得
    eq(payments.merchantStoreId, user.store.id),

    // 決済情報のステータスが成功している決済情報を取得
    eq(payments.status, PaymentStatusEnum.SUCCESS),

    // 決済種別の条件を追加
    generatePaymentTypeFilterCondition(filter.types),

    // 日付の範囲指定の条件を追加
    generateDateRangeCondition(filter.from, filter.to),
  );

  // 決済情報を取得
  const paymentList = await db
    .select({
      id: payments.id,
      type: payments.type,
      tranAt: payments.tranAt,
      price: payments.price,
      paymentOrderId: payments.paymentOrderId,
      discountAmount: merchantCouponUsages.discountAmount,
    })
    .from(payments)
    .leftJoin(
      paymentTransactions,
      eq(payments.id, paymentTransactions.paymentId),
    )
    .leftJoin(
      merchantCouponUsages,
      eq(paymentTransactions.merchantCouponUsageId, merchantCouponUsages.id),
    )
    .where(whereClause)
    .groupBy(payments.id)
    .orderBy(desc(payments.tranAt));

  // 提示型クーポン利用の場合は、金額をクーポン割引額に変換する
  const processedPaymentList = paymentList.map((payment) => {
    if (
      payment.type === PaymentTypeEnum.MERCHANT_COUPON_USE &&
      payment.discountAmount
    ) {
      const { discountAmount, ...rest } = payment;
      return {
        ...rest,
        price: discountAmount,
      };
    }
    return payment;
  });

  return {
    payments: processedPaymentList,
  };
}

// 戻り値の型
export type ListPaymentHistoriesType = Awaited<
  ReturnType<typeof listPaymentHistories>
>;
