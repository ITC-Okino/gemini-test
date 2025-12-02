import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import type { PageSizeEnum } from "@/core/types/data-table";
import { maxPageSize } from "@/core/types/data-table";
import { db, payments, pointRewardOPGift, userAccounts, users } from "@/db";
import { and, count, desc, eq, like, or } from "drizzle-orm";

/**
 * [概要]
 * OPギフト申し込み履歴を取得
 *
 * [詳細]
 * - pointRewardId に対する申し込み一覧を取得
 * - payments から payment -> userAccount -> user の関係を使用してユーザー情報を取得
 * - 有効期限は pointRewardOPGift.expiresAt から取得
 * - ページネーション対応
 * - キーワード検索対応
 */

export async function listOPGiftApplications({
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
  const searchConditions = and(
    eq(payments.type, "POINT_REWARD"),
    eq(payments.pointRewardId, pointRewardId),
    eq(payments.status, "SUCCESS"),
    // キーワード検索
    filter.search
      ? or(
          like(users.id, `%${filter.search}%`),
          like(users.name, `%${filter.search}%`),
          like(payments.id, `%${filter.search}%`),
        )
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  // 検索条件に users テーブルを含むため、SQL builder で明示的に JOIN する
  const [applicationList, [{ count: applicationCount }]] = await db.batch([
    db
      .select({
        id: payments.id,
        tranAt: payments.tranAt,
        paymentOrderId: payments.paymentOrderId,
        userId: users.id,
        userName: users.name,
        expiresAt: pointRewardOPGift.expiresAt,
        expirationLabel: pointRewardOPGift.expirationLabel,
      })
      .from(payments)
      .leftJoin(userAccounts, eq(payments.userAccountId, userAccounts.id))
      .leftJoin(users, eq(userAccounts.userId, users.id))
      .leftJoin(
        pointRewardOPGift,
        eq(payments.pointRewardOPGiftId, pointRewardOPGift.id),
      )
      .where(searchConditions)
      .orderBy(desc(payments.createdAt))
      .limit(pageSize)
      .offset(page * pageSize),
    db
      .select({ count: count() })
      .from(payments)
      .leftJoin(userAccounts, eq(payments.userAccountId, userAccounts.id))
      .leftJoin(users, eq(userAccounts.userId, users.id))
      .where(searchConditions),
  ]);

  return {
    history: applicationList.map((app) => {
      return {
        id: app.id,
        userId: app.userId || "",
        userName: app.userName || "不明",
        tranAt: app.tranAt || new Date(),
        expiresAt: app.expiresAt || new Date(),
        expirationLabel: app.expirationLabel || "",
        paymentOrderId: app.paymentOrderId || "",
      };
    }),
    count: applicationCount,
  };
}

// 戻り値の型
export type ListOPGiftApplicationsType = Awaited<
  ReturnType<typeof listOPGiftApplications>
>;
