import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { maxSearchDays } from "@/core/lib/date/constants";
import { validateDateRange } from "@/core/lib/date/validate-date-ranges";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchantCouponUsages, paymentTransactions, payments } from "@/db";
import {
  PaymentStatusEnum,
  type PaymentType,
  PaymentTypeEnum,
} from "@/db/enum";
import { and, between, count, eq, inArray, sum } from "drizzle-orm";

type MappedResult = {
  paymentType: PaymentType;
  value: number;
  count: number;
};

export type GetPaymentSummaryType = {
  summary: {
    sales: number;
    transactionCount: number;
  };
  data: MappedResult[];
};

/**
 * 決済集計を取得する
 *
 * [概要]
 * 決済サマリーの一覧を取得する。
 */
export async function getPaymentSummary({
  merchantId,
  filter,
}: {
  merchantId?: string;
  filter: {
    from: Date;
    to: Date;
    merchant?: string; // 加盟店IDで絞り込み
    store?: string; // 店舗IDで絞り込み
  };
}): Promise<GetPaymentSummaryType> {
  const { from, to, merchant, store } = filter;
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者とその上位権限のみ）
  if (merchantId) {
    // 加盟店IDが指定されていれば、加盟店レベルでの権限チェック
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });
  } else {
    // 加盟店IDが指定されていなければ、プロバイダーレベルでの権限チェック
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });
  }

  // 期間フィルターのバリデーション
  validateDateRange({
    from,
    to,
    maxSearchDays: maxSearchDays,
  });

  // 日付条件を設定
  const dateCondition = between(payments.tranAt, from, to);

  // 条件を設定
  const whereClause = and(
    // 加盟店IDが指定されていれば、加盟店IDで絞り込み
    merchantId ? eq(payments.merchantId, merchantId) : undefined,
    // 絞り込み：成功
    eq(payments.status, PaymentStatusEnum.SUCCESS),
    // 絞り込み：日付
    dateCondition,
    // 絞り込み：加盟店ID
    merchant ? eq(payments.merchantId, merchant) : undefined,
    // 絞り込み：店舗ID
    store ? eq(payments.merchantStoreId, store) : undefined,
    // 取引種別
    inArray(payments.type, [
      PaymentTypeEnum.USE, // 利用
      PaymentTypeEnum.USE_CANCEL, // 利用取り消し
      PaymentTypeEnum.CHARGE, // チャージ
      PaymentTypeEnum.CHARGE_CANCEL, // チャージ取消
      PaymentTypeEnum.RETURN, // 返金
      PaymentTypeEnum.MERCHANT_COUPON_USE, // 加盟店クーポン利用
    ]),
  );

  // 取引種別ごとの集計を取得
  const typeResults = await db
    .select({
      type: payments.type,
      value: sum(payments.price).mapWith(Number),
      count: count(payments.id),
      merchantCouponUsage: {
        id: merchantCouponUsages.id,
        discountAmount: sum(merchantCouponUsages.discountAmount).mapWith(
          Number,
        ),
      },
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
    .groupBy(payments.type);

  // 利用
  const useResult = typeResults.find(
    (result) => result.type === PaymentTypeEnum.USE,
  );

  // 利用取り消しと返品の合計
  const useCancelResult = typeResults
    .filter(
      (result) =>
        result.type === PaymentTypeEnum.USE_CANCEL ||
        result.type === PaymentTypeEnum.RETURN,
    )
    .reduce(
      (acc, result) => {
        return {
          value: acc.value + (result.value ?? 0),
          count: acc.count + (result.count ?? 0),
        };
      },
      { value: 0, count: 0 },
    );
  // charge
  const chargeResult = typeResults.find(
    (result) => result.type === PaymentTypeEnum.CHARGE,
  );
  // charge cancel
  const chargeCancelResult = typeResults.find(
    (result) => result.type === PaymentTypeEnum.CHARGE_CANCEL,
  );

  // クーポン割引
  const couponDiscountResult = typeResults.find(
    (result) => result.type === PaymentTypeEnum.MERCHANT_COUPON_USE,
  );

  // 売上金額（返品、キャンセルを減額）
  const salesAmount =
    (useResult?.value ?? 0) -
    (useCancelResult.value ?? 0) -
    (chargeResult?.value ?? 0) +
    (chargeCancelResult?.value ?? 0);

  return {
    summary: {
      // 売上(返品、キャンセルを減額)
      sales: salesAmount,
      // 取引件数
      transactionCount: typeResults.reduce(
        (acc, result) => acc + (result.count ?? 0),
        0,
      ),
    },
    data: [
      // 売上
      {
        paymentType: PaymentTypeEnum.USE,
        value: useResult?.value ?? 0,
        count: useResult?.count ?? 0,
      },
      // 返金
      {
        paymentType: PaymentTypeEnum.RETURN,
        value: useCancelResult.value ?? 0,
        count: useCancelResult.count ?? 0,
      },
      // チャージ
      {
        paymentType: PaymentTypeEnum.CHARGE,
        value: chargeResult?.value ?? 0,
        count: chargeResult?.count ?? 0,
      },
      // チャージ取消
      {
        paymentType: PaymentTypeEnum.CHARGE_CANCEL,
        value: chargeCancelResult?.value ?? 0,
        count: chargeCancelResult?.count ?? 0,
      },
      // クーポン割引
      {
        paymentType: PaymentTypeEnum.MERCHANT_COUPON_USE,
        value: couponDiscountResult?.merchantCouponUsage?.discountAmount ?? 0,
        count: couponDiscountResult?.count ?? 0,
      },
    ],
  };
}
