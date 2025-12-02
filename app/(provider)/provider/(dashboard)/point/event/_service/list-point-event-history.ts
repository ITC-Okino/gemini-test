import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import {
  db,
  payments,
  pointEvents,
  providerMembers,
  userAccounts,
  users,
} from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import { and, count, desc, eq } from "drizzle-orm";

/**
 * ポイントイベントの履歴一覧を取得する
 */
export async function listPointEventHistory({
  pointEventId,
  page = 0,
  pageSize = 10,
  filter,
}: {
  pointEventId: string; // ポイントイベントID
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string; // 検索条件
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

  // where条件を事前に定義
  const whereConditions = and(
    eq(payments.pointEventId, pointEventId),
    eq(payments.status, ProcessStatusEnum.SUCCESS),
    filter?.search ? eq(payments.paymentOrderId, filter.search) : undefined,
  );

  const [historyList, [{ count: historyCount }]] = await db.batch([
    db
      .select({
        userId: userAccounts.id, // ユーザーID
        userName: userAccounts.name, // 氏名
        tranAt: payments.tranAt, // 付与日時
        orderId: payments.paymentOrderId, // 取引番号
        hasLocation: payments.pointEventLocationId, // 位置情報の有無
        methodType: payments.methodType, // 付与方法
        providerMember: {
          id: providerMembers.id,
          email: users.email,
        },
      })
      .from(payments)
      .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
      .innerJoin(userAccounts, eq(payments.userAccountId, userAccounts.id))
      .leftJoin(
        providerMembers,
        eq(payments.providerMemberId, providerMembers.id),
      )
      .leftJoin(users, eq(providerMembers.userId, users.id))
      .where(whereConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(payments.tranAt)),

    db.select({ count: count() }).from(payments).where(whereConditions),
  ]);

  return {
    history: historyList,
    count: historyCount,
  };
}

// 戻り値の型
export type ListPointEventHistoryType = Awaited<
  ReturnType<typeof listPointEventHistory>
>;
