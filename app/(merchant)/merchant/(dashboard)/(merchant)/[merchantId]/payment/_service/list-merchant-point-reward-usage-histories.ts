import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { maxSearchDays } from "@/core/lib/date/constants";
import { validateDateRange } from "@/core/lib/date/validate-date-ranges";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, payments, pointRewardUsage, pointRewards } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/schema/payment.enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { and, count, desc, eq, gte, inArray, like, lte, or } from "drizzle-orm";

/**
 * 自治体発行のポイント交換商品（クーポン・体験）の利用履歴一覧を返す
 */
export async function listPointRewardUsageHistories({
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  merchantId: string; // 加盟店ID
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string; // キーワードでの検索
    // 期間フィルター用のパラメータを追加
    from?: Date;
    to?: Date;
  };
}) {
  // 認証チェック
  const user = await checkCurrentUser();
  // ユーザーの権限チェック（加盟店管理者とその上位権限のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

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
    // 加盟店IDで絞り込み
    eq(payments.merchantId, merchantId),
    // 決済種別がポイント交換商品交換時のもの
    eq(payments.type, PaymentTypeEnum.POINT_REWARD),
    // ステータスが成功のもののみ
    eq(payments.status, PaymentStatusEnum.SUCCESS),

    // クーポンまたは体験のみ
    inArray(pointRewards.category, [
      PointRewardCategoryEnum.COUPON,
      PointRewardCategoryEnum.EXPERIENCE,
    ]),

    // ポイント交換利用履歴が利用済みのもの
    eq(pointRewardUsage.used, true),

    filter.search
      ? or(
          // ポイント交換商品名は部分一致
          like(pointRewards.name, `%${filter.search}%`),
          // 申し込み番号は完全一致
          eq(payments.paymentOrderId, filter.search),
        )
      : undefined,

    // 期間フィルターの条件を追加
    filter.from ? gte(pointRewardUsage.usedAt, filter.from) : undefined,
    filter.to ? lte(pointRewardUsage.usedAt, filter.to) : undefined,
  );

  // メインクエリとカウントクエリを作成
  const mainQuery = db
    .select({
      id: payments.id,
      paymentOrderId: payments.paymentOrderId,
      name: pointRewards.name,
      requiredPoint: pointRewards.requiredPoint,
      pointRewardUsage: {
        usedAt: pointRewardUsage.usedAt,
        merchantStoreName: pointRewardUsage.merchantStoreName,
      },
    })
    .from(payments)
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .innerJoin(
      pointRewardUsage,
      eq(payments.pointRewardUsageId, pointRewardUsage.id),
    )
    .where(whereClause)
    .limit(pageSize)
    .offset(page * pageSize)
    .orderBy(desc(pointRewardUsage.usedAt));

  const countQuery = db
    .select({ count: count() })
    .from(payments)
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .innerJoin(
      pointRewardUsage,
      eq(payments.pointRewardUsageId, pointRewardUsage.id),
    )
    .where(whereClause);

  // クエリを実行
  const [usageList, [usageCount]] = await db.batch([mainQuery, countQuery]);

  return {
    usages: usageList,
    count: usageCount.count,
  };
}

// 戻り値の型
export type ListPointRewardUsageHistoriesType = Awaited<
  ReturnType<typeof listPointRewardUsageHistories>
>;
