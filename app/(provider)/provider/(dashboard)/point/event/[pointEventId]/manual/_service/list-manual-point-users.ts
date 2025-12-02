import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { ActiveStatusEnum, db, userAccounts, users } from "@/db";
import { and, desc, eq, like, or } from "drizzle-orm";

/**
 * ポイント手動付与対象ユーザーの一覧を取得する
 */
export async function listManualPointUsers({
  filter = {},
}: {
  filter?: {
    search?: string;
  };
} = {}) {
  // 認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者以上の権限のみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  if (!filter.search) {
    return [];
  }

  // where 条件
  const whereClause = filter?.search
    ? and(
        or(
          like(userAccounts.id, `%${filter.search}%`),
          like(userAccounts.name, `%${filter.search}%`),
          like(userAccounts.tel, `%${filter.search.replace(/-/g, "")}%`),
          eq(users.email, filter.search),
        ),
        eq(userAccounts.status, ActiveStatusEnum.ACTIVE), // 利用中のユーザーのみ
      )
    : undefined;

  // データの取得と全件数の取得を並列で行う
  return await db
    .select({
      id: userAccounts.id,
      name: userAccounts.name,
      kana: userAccounts.kana,
      tel: userAccounts.tel,
      status: userAccounts.status,
      zip: userAccounts.zip,
      prefecture: userAccounts.prefecture,
      city: userAccounts.city,
      address1: userAccounts.address1,
      user: {
        email: users.email,
      },
    })
    .from(userAccounts)
    .innerJoin(users, eq(userAccounts.userId, users.id))
    .where(whereClause)
    .orderBy(desc(userAccounts.createdAt));
}

// 戻り値の型
export type ListManualPointUsersType = Awaited<
  ReturnType<typeof listManualPointUsers>
>;
