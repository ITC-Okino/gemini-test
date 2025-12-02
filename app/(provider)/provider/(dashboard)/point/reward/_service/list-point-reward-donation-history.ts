import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, payments, pointRewardDonation } from "@/db";
import { PaymentStatusEnum } from "@/db/enum";
import { and, count, desc, eq, like, or } from "drizzle-orm";

/**
 * ポイント交換商品の寄付履歴一覧を取得する
 */
export async function listPointRewardDonationHistory({
  pointRewardId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  pointRewardId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
  };
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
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
  );
  const innerJoinConditions = and(
    eq(payments.pointRewardDonationId, pointRewardDonation.id),
    filter.search
      ? or(
          like(pointRewardDonation.name, `%${filter.search}%`),
          // paymentOrderIdの完全一致
          eq(payments.paymentOrderId, filter.search),
        )
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [historyList, [{ count: historyCount }]] = await db.batch([
    db
      .select({
        id: payments.id,
        userId: payments.userAccountId,
        tranAt: payments.tranAt,
        paymentOrderId: payments.paymentOrderId,
        name: pointRewardDonation.name,
      })
      .from(payments)
      .innerJoin(pointRewardDonation, innerJoinConditions)
      .where(historySearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(payments.createdAt)),
    db
      .select({ count: count() })
      .from(payments)
      .innerJoin(pointRewardDonation, innerJoinConditions)
      .where(historySearchConditions),
  ]);

  // 現在ページのデータと件数を返す
  return {
    history: historyList,
    count: historyCount,
  };
}

// 戻り値の型
export type ListPointRewardDonationHistoryType = Awaited<
  ReturnType<typeof listPointRewardDonationHistory>
>;
