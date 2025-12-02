import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, userAccounts, users } from "@/db";
import { and, count, desc, eq, like, or } from "drizzle-orm";

/**
 * 自治体ユーザー（UserAccount）一覧を返す
 */
export async function listUserAccounts({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string;
    status?: "ACTIVE" | "INACTIVE"; // ステータスでのフィルタリング
  };
} = {}) {
  // 認証チェック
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

  // where 条件
  const whereClause = and(
    filter.search
      ? or(
          like(userAccounts.name, `%${filter.search}%`),
          like(userAccounts.kana, `%${filter.search}%`),
          eq(users.email, filter.search),
          like(userAccounts.tel, `%${filter.search.replace(/-/g, "")}%`),
        )
      : undefined,
    filter.status ? eq(userAccounts.status, filter.status) : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [userAccountList, [userAccountCount]] = await db.batch([
    db
      .select({
        id: userAccounts.id,
        name: userAccounts.name,
        kana: userAccounts.kana,
        tel: userAccounts.tel,
        zip: userAccounts.zip,
        prefecture: userAccounts.prefecture,
        city: userAccounts.city,
        address1: userAccounts.address1,
        status: userAccounts.status,
        createdAt: userAccounts.createdAt,
        user: {
          email: users.email,
        },
      })
      .from(userAccounts)
      .innerJoin(users, eq(userAccounts.userId, users.id))
      .where(whereClause)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(userAccounts.createdAt)),
    db
      .select({ count: count() })
      .from(userAccounts)
      .innerJoin(users, eq(userAccounts.userId, users.id))
      .where(whereClause),
  ]);

  // 現在ページのデータと件数を返す
  return {
    userAccounts: userAccountList,
    count: userAccountCount.count,
  };
}

// 戻り値の型
export type ListUserAccountsType = Awaited<ReturnType<typeof listUserAccounts>>;
