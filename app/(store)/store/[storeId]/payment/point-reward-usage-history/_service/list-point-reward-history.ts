import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { maxSearchDays } from "@/core/lib/date/constants";
import { validateDateRange } from "@/core/lib/date/validate-date-ranges";
import { db, payments, pointRewardUsage } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { and, desc, eq, gte, lte } from "drizzle-orm";

/**
 * 日付範囲の条件を生成する
 */
function generateDateRangeCondition(from: Date, to: Date) {
  // 日付の範囲指定の条件を生成
  return and(
    gte(pointRewardUsage.usedAt, from),
    lte(pointRewardUsage.usedAt, to),
  );
}

type ListPointRewardUsageHistoryProps = {
  storeId: string;
  filter: {
    from: Date; // 開始日
    to: Date; // 終了日
  };
};

/**
 * ポイント交換商品利用履歴一覧
 */
export async function listPointRewardUsageHistory({
  storeId,
  filter,
}: ListPointRewardUsageHistoryProps) {
  // 店舗のユーザーチェック・取得
  const user = await checkStoreUserAccess(storeId);

  // 期間フィルターのバリデーション
  validateDateRange({
    from: filter.from,
    to: filter.to,
    maxSearchDays: maxSearchDays,
  });

  // 決済情報を取得
  return db
    .select({
      id: pointRewardUsage.id,
      usedAt: pointRewardUsage.usedAt,
      name: pointRewardUsage.name,
    })
    .from(pointRewardUsage)
    .innerJoin(payments, eq(payments.pointRewardUsageId, pointRewardUsage.id))
    .where(
      and(
        // 店舗のpaymentIdと一致する決済情報を取得
        eq(payments.merchantStoreId, user.store.id),

        // 決済情報のステータスが成功している決済情報を取得
        eq(payments.status, PaymentStatusEnum.SUCCESS),

        // 決済種別がポイント交換商品利用のもの
        eq(payments.type, PaymentTypeEnum.POINT_REWARD_USE),

        // 日付の範囲指定の条件を追加
        generateDateRangeCondition(filter.from, filter.to),
      ),
    )
    .orderBy(desc(pointRewardUsage.usedAt));
}

// 戻り値の型
export type ListPointRewardUsageHistoryType = Awaited<
  ReturnType<typeof listPointRewardUsageHistory>
>;
