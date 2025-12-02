import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, payments, pointEvents } from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import { and, count, desc, eq, like } from "drizzle-orm";

/**
 * ポイントイベントの履歴一覧を取得する
 */
export async function listPointEventHistory({
  pointEventId,
  merchantId,
  page = 0,
  pageSize = 10,
  filter,
}: {
  pointEventId: string; // ポイントイベントID
  merchantId: string; // 加盟店ID
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string; // 検索条件
  };
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者または上位権限のユーザーのみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId,
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // where条件を事前に定義
  const whereConditions = and(
    eq(payments.pointEventId, pointEventId),
    eq(payments.status, ProcessStatusEnum.SUCCESS), // 成功した取引のみ
    eq(pointEvents.merchantId, merchantId), // 作成加盟店であること
    filter?.search
      ? like(payments.paymentOrderId, `%${filter.search}%`)
      : undefined,
  );

  const [historyList, [{ count: historyCount }]] = await db.batch([
    db
      .select({
        tranAt: payments.tranAt, // 付与日時
        orderId: payments.paymentOrderId, // 取引番号
        hasLocation: payments.pointEventLocationId, // 位置情報の有無
      })
      .from(payments)
      .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
      .where(whereConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(payments.tranAt)),

    db
      .select({ count: count() })
      .from(payments)
      .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
      .where(whereConditions),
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
