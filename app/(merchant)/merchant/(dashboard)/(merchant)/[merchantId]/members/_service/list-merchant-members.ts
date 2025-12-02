import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, merchantMembers, users } from "@/db";
import { type SQL, and, count, eq, like, or } from "drizzle-orm";

/**
 * 加盟店メンバー一覧を返す
 */
export async function listMerchantMembers({
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  merchantId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    status?: "ACTIVE" | "INACTIVE";
  };
}) {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // where 条件
  const conditions = [eq(merchantMembers.merchantId, merchantId)];

  if (filter.search) {
    conditions.push(
      or(
        like(merchantMembers.name, `%${filter.search}%`),
        like(merchantMembers.nameKana, `%${filter.search}%`),
        like(users.email, `%${filter.search}%`),
      ) as SQL<unknown>,
    );
  }

  if (filter.status) {
    conditions.push(eq(merchantMembers.status, filter.status));
  }

  const whereClause = and(...conditions);

  // データの取得と全件数の取得を並列で行う
  const [members, [memberCount]] = await db.batch([
    db
      .select({
        id: merchantMembers.id,
        name: merchantMembers.name,
        nameKana: merchantMembers.nameKana,
        status: merchantMembers.status,
        user: {
          email: users.email,
        },
      })
      .from(merchantMembers)
      .innerJoin(users, eq(merchantMembers.userId, users.id))
      .where(whereClause)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(merchantMembers.status, merchantMembers.createdAt),

    db
      .select({ count: count() })
      .from(merchantMembers)
      .innerJoin(users, eq(merchantMembers.userId, users.id))
      .where(whereClause),
  ]);

  // 現在ページのデータと件数を返す
  return {
    data: members,
    count: memberCount.count,
  };
}

// 戻り値の型
export type ListMerchantMembersReturnType = Awaited<
  ReturnType<typeof listMerchantMembers>
>;
