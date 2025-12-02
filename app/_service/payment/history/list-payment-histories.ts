import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { maxSearchDays } from "@/core/lib/date/constants";
import { validateDateRange } from "@/core/lib/date/validate-date-ranges";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import {
  db,
  merchantCouponUsages,
  merchantStores,
  merchants,
  paymentTransactions,
  payments,
} from "@/db";
import {
  PaymentStatusEnum,
  PaymentTransactionVolumeTypeEnum,
  type PaymentType,
  PaymentTypeEnum,
} from "@/db/schema/payment.enum";
import {
  and,
  countDistinct,
  desc,
  eq,
  gte,
  inArray,
  like,
  lte,
  or,
} from "drizzle-orm";
/**
 * [概要]
 * UIでの取引種別
 *
 * - USE: 売上
 * - CHARGE: チャージ
 * - CHARGE_CANCEL: チャージ取消
 * - RETURN: 返金
 * - MERCHANT_COUPON_USE: 提示型クーポン利用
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
 *
 * [注意]
 * このフィルタリングロジックは payment-history-list.tsx の isShowNormalTransaction 関数と
 * 相関関係があります。片方を変更する場合は、もう片方への影響も確認してください。
 *
 * @see {@link ../_components/payment-history-list.tsx#isShowNormalTransaction}
 */
function getPaymentTypeCondition(types: FilterType[] | undefined) {
  if (!types || types.length === 0) {
    return inArray(payments.type, [
      PaymentTypeEnum.USE,
      PaymentTypeEnum.RETURN,
      PaymentTypeEnum.USE_CANCEL,
      PaymentTypeEnum.CHARGE,
      PaymentTypeEnum.CHARGE_CANCEL,
      PaymentTypeEnum.MERCHANT_COUPON_USE,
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
 * 取引履歴一覧を返す
 * 自治体向け一覧、加盟店向け一覧、自治体向け利用者別一覧
 * 注意）利用者向けの場合は残高利用とポイント利用に分けらるので、残高利用のみに絞る
 */
export async function listPaymentHistories({
  userAccountId,
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  userAccountId?: string; // 利用者アカウントID
  merchantId?: string; // 加盟店ID
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string; // キーワードでの検索
    type?: FilterType[]; // 取引種別でのフィルタリング
    // 期間フィルター用のパラメータを追加
    from?: Date;
    to?: Date;
    merchant?: string; // 加盟店IDで絞り込み
    store?: string; // 店舗ID
  };
}) {
  // 認証チェック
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

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // 期間フィルターのバリデーション
  validateDateRange({
    from: filter.from,
    to: filter.to,
    maxSearchDays: maxSearchDays,
  });

  const whereClause = and(
    // 決済のステータスが成功のもの
    eq(payments.status, PaymentStatusEnum.SUCCESS),
    // 利用者アカウントIDが指定されていれば、利用者アカウントIDで絞り込み
    userAccountId ? eq(payments.userAccountId, userAccountId) : undefined,
    // 加盟店IDが指定されていれば、加盟店IDで絞り込み
    merchantId ? eq(payments.merchantId, merchantId) : undefined,
    // 利用者アカウントIDが指定されていれば VALUE のものに絞り込み
    // ポイント利用分は別タブに分かれるため。
    userAccountId
      ? eq(
          paymentTransactions.volumeType,
          PaymentTransactionVolumeTypeEnum.VALUE,
        )
      : undefined,
    filter.search
      ? or(
          // 加盟店名は部分一致
          like(merchants.name, `%${filter.search}%`),
          // 店舗名は部分一致
          like(merchantStores.name, `%${filter.search}%`),
          // カスタムIDは完全一致
          eq(merchants.customId, filter.search),
        )
      : undefined,
    // 期間フィルターの条件を追加
    filter.from ? gte(payments.tranAt, filter.from) : undefined,
    filter.to ? lte(payments.tranAt, filter.to) : undefined,
    // 絞り込み：加盟店ID
    filter.merchant ? eq(payments.merchantId, filter.merchant) : undefined,
    // 絞り込み：店舗ID
    filter.store ? eq(payments.merchantStoreId, filter.store) : undefined,
    // 絞り込み：取引種別
    getPaymentTypeCondition(filter.type),
  );

  // データの取得と全件数の取得を並列で行う
  const [paymentList, [paymentCount]] = await db.batch([
    db
      .select({
        id: payments.id,
        paymentOrderId: payments.paymentOrderId, // 決済注文ID
        tranAt: payments.tranAt, // 取引日時
        merchantId: merchants.id, // 加盟店ID
        merchantCustomId: merchants.customId, // 加盟店カスタムID
        merchantName: merchants.name, // 加盟店名
        merchantStoreId: payments.merchantStoreId, // 店舗ID
        merchantStoreName: merchantStores.name, // 店舗名
        type: payments.type, // 取引種別
        price: payments.price, // 金額
        discountAmount: merchantCouponUsages.discountAmount, // クーポン割引額
      })
      .from(payments)
      .leftJoin(merchants, eq(payments.merchantId, merchants.id))
      .leftJoin(merchantStores, eq(payments.merchantStoreId, merchantStores.id))
      .leftJoin(
        paymentTransactions,
        eq(payments.id, paymentTransactions.paymentId),
      )
      .leftJoin(
        merchantCouponUsages,
        eq(paymentTransactions.merchantCouponUsageId, merchantCouponUsages.id),
      )
      .where(whereClause)
      .limit(pageSize)
      .offset(page * pageSize)
      .groupBy(payments.id)
      .orderBy(desc(payments.tranAt)),

    db
      .select({ count: countDistinct(payments.id) })
      .from(payments)
      .leftJoin(merchants, eq(payments.merchantId, merchants.id))
      .leftJoin(merchantStores, eq(payments.merchantStoreId, merchantStores.id))
      .leftJoin(
        paymentTransactions,
        eq(payments.id, paymentTransactions.paymentId),
      )
      .where(whereClause),
  ]);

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
    count: paymentCount.count || 0,
  };
}

// 戻り値の型
export type ListPaymentHistoriesType = Awaited<
  ReturnType<typeof listPaymentHistories>
>;
