import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { getMonthFromTo } from "@/core/lib/date";
import {
  db,
  merchantStores,
  paymentTransactions,
  payments,
  pointEvents,
  pointRewards,
} from "@/db";
import { PaymentStatusEnum } from "@/db/enum";
import { and, desc, eq, gte, isNull, lte, not, or, sql } from "drizzle-orm";

// デフォルトの取得件数
const DEFAULT_TAKE_COUNT = 20;

/**
 * [概要]
 * UIでの決済方法の種別
 *
 * - USE: 支払い
 * - CHARGE: チャージ
 * - POINT: ポイント
 * - CHARGE_CANCEL: チャージキャンセル
 * - RETURN: 返金
 */
export type FilterType =
  | "USE"
  | "CHARGE"
  | "POINT"
  | "CHARGE_CANCEL"
  | "RETURN";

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
    return or(
      eq(payments.type, "USE"),
      eq(payments.type, "CHARGE"),
      eq(payments.type, "CHARGE_CANCEL"),
      eq(payments.type, "RETURN"),
      eq(payments.type, "USE_CANCEL"),
      eq(payments.type, "POINT_EVENT"),
      eq(payments.type, "POINT_REWARD"),
    );
  }

  const conditions = [];
  for (const type of types) {
    switch (type) {
      case "USE":
        conditions.push(eq(payments.type, "USE"));
        break;
      case "CHARGE":
        conditions.push(eq(payments.type, "CHARGE"));
        break;
      case "POINT":
        conditions.push(eq(payments.type, "POINT_EVENT"));
        conditions.push(eq(payments.type, "POINT_REWARD"));
        conditions.push(
          and(
            not(isNull(paymentTransactions.pointIncentive)),
            not(eq(paymentTransactions.pointIncentive, 0)),
          ),
        );
        break;
      case "CHARGE_CANCEL":
        conditions.push(eq(payments.type, "CHARGE_CANCEL"));
        break;
      case "RETURN":
        conditions.push(eq(payments.type, "USE_CANCEL"));
        conditions.push(eq(payments.type, "RETURN"));
        break;
    }
  }

  return or(...conditions);
}

/**
 * 日付範囲の条件を返す
 */
function getDateRangeCondition(year?: number, month?: number) {
  if (!year || !month) return undefined;
  const dateRange = getMonthFromTo({ year, month });
  return dateRange
    ? and(
        gte(payments.tranAt, dateRange.from),
        lte(payments.tranAt, dateRange.to),
      )
    : undefined;
}

/**
 * 決済履歴一覧を返す
 */
export async function listPaymentHistories({
  filter = {},
}: {
  filter?: {
    types?: FilterType[]; // 決済方法の種別でのフィルタリング
    year?: number;
    month?: number;
  };
} = {}) {
  // 自治体のユーザー情報を取得
  const user = await checkUserWithAccount();

  // 検索条件を作成
  const whereClause = and(
    // ユーザーの accountId で検索
    eq(payments.userAccountId, user.userAccount.id),

    // 決済情報のステータスが成功している決済情報を取得
    eq(payments.status, PaymentStatusEnum.SUCCESS),

    // 決済情報の種別に指定があった場合は条件を追加
    getPaymentTypeCondition(filter.types),

    // 範囲指定が存在した場合は範囲指定の条件を追加
    getDateRangeCondition(filter.year, filter.month),
  );

  // 決済履歴の取得クエリを構築
  const query = db
    .select({
      id: payments.id,
      type: payments.type,
      price: payments.price,
      tranAt: payments.tranAt,
      pointIncentive:
        sql<number>`sum(${paymentTransactions.pointIncentive})`.mapWith(
          (value) => Number(value) || 0,
        ),
      valueBalance: payments.valueBalance,
      merchantStore: {
        name: merchantStores.name,
      },
      pointEvent: {
        name: pointEvents.name,
      },
      pointReward: {
        name: pointRewards.name,
      },
      paymentOrderId: payments.paymentOrderId,
    })
    .from(payments)
    .leftJoin(
      paymentTransactions,
      eq(paymentTransactions.paymentId, payments.id),
    )
    .leftJoin(merchantStores, eq(merchantStores.id, payments.merchantStoreId))
    .leftJoin(pointEvents, eq(pointEvents.id, payments.pointEventId))
    .leftJoin(pointRewards, eq(pointRewards.id, payments.pointRewardId))
    .groupBy(payments.id)
    .orderBy(desc(payments.tranAt))
    .where(whereClause);

  // 期間指定がない場合はデフォルトの件数に制限
  if (!filter.year && !filter.month) {
    query.limit(DEFAULT_TAKE_COUNT);
  }

  return query.all();
}

// 戻り値の型
export type ListPaymentHistoriesType = Awaited<
  ReturnType<typeof listPaymentHistories>
>;
