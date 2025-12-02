import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, payments, pointRewardUsage, pointRewards } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { and, count, desc, eq } from "drizzle-orm";

/**
 * ポイント交換商品以外の申し込み履歴一覧を取得する
 */
export async function listPointRewardNonProductHistory({
  merchantId,
  pointRewardId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  merchantId: string;
  pointRewardId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    unused?: boolean;
  };
}) {
  const user = await checkCurrentUser();
  // ユーザーの権限チェック（加盟店管理者のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId,
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // 検索条件の構築
  const historySearchConditions = and(
    eq(payments.pointRewardId, pointRewardId),
    eq(payments.status, PaymentStatusEnum.SUCCESS),

    // 対象加盟店のポイント交換商品のみ
    eq(pointRewards.merchantId, merchantId),

    // ポイント交換利用申し込み履歴のみ
    eq(payments.type, PaymentTypeEnum.POINT_REWARD),
  );

  const innerJoinConditions = and(
    eq(payments.pointRewardUsageId, pointRewardUsage.id),
    filter.search
      ? // paymentOrderIdの完全一致
        eq(payments.paymentOrderId, filter.search)
      : undefined,
    filter.unused ? eq(pointRewardUsage.used, false) : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [historyList, [{ count: historyCount }]] = await db.batch([
    db
      .select({
        id: payments.id,
        userId: payments.userAccountId,
        tranAt: payments.tranAt,
        paymentOrderId: payments.paymentOrderId,
        userName: pointRewardUsage.name,
        used: pointRewardUsage.used,
        usedAt: pointRewardUsage.usedAt,
        merchantStoreName: pointRewardUsage.merchantStoreName,
      })
      .from(payments)
      .innerJoin(pointRewardUsage, innerJoinConditions)
      .innerJoin(pointRewards, eq(pointRewards.id, payments.pointRewardId))
      .where(historySearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(payments.createdAt)),
    db
      .select({ count: count() })
      .from(payments)
      .innerJoin(pointRewardUsage, innerJoinConditions)
      .innerJoin(pointRewards, eq(pointRewards.id, payments.pointRewardId))
      .where(historySearchConditions),
  ]);

  // 現在ページのデータと件数を返す
  return {
    history: historyList,
    count: historyCount,
  };
}

// 戻り値の型
export type ListPointRewardNonProductHistoryType = Awaited<
  ReturnType<typeof listPointRewardNonProductHistory>
>;
