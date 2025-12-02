import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, providerMembers, users } from "@/db";
import { and, count, desc, eq, like, or } from "drizzle-orm";

/**
 * 自治体メンバー（ProviderMember）一覧を返す
 */
export async function listProviderMembers({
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

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者・担当者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  const providerMembersSearchConditions = and(
    filter.search
      ? or(
          like(providerMembers.name, `%${filter.search}%`),
          like(providerMembers.nameKana, `%${filter.search}%`),
          like(users.email, `%${filter.search}%`),
        )
      : undefined,

    filter.status ? eq(providerMembers.status, filter.status) : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [providerMemberList, [{ count: providerMemberCount }]] = await db.batch(
    [
      db
        .select({
          id: providerMembers.id,
          name: providerMembers.name,
          nameKana: providerMembers.nameKana,
          role: providerMembers.role,
          status: providerMembers.status,
          createdAt: providerMembers.createdAt,
          user: {
            email: users.email,
          },
        })
        .from(providerMembers)
        .innerJoin(users, eq(providerMembers.userId, users.id))
        .where(providerMembersSearchConditions)
        .limit(pageSize)
        .offset(page * pageSize)
        .orderBy(desc(providerMembers.createdAt)),

      db
        .select({ count: count() })
        .from(providerMembers)
        .innerJoin(users, eq(providerMembers.userId, users.id))
        .where(providerMembersSearchConditions),
    ],
  );

  // 現在ページのデータと件数を返す
  return {
    providerMembers: providerMemberList,
    count: providerMemberCount,
  };
}

// 戻り値の型
export type ListProviderMembersType = Awaited<
  ReturnType<typeof listProviderMembers>
>;
