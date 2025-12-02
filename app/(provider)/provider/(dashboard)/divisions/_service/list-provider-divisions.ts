import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, providerDivisions } from "@/db";
import { and, desc, like, or } from "drizzle-orm";

/**
 * 自治体部門（ProviderDivision）一覧を返す
 */
export async function listProviderDivisions({
  filter = {},
}: {
  filter?: {
    search?: string;
  };
} = {}) {
  // 認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者・担当者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const divisionsSearchConditions = and(
    filter.search
      ? or(
          like(providerDivisions.name, `%${filter.search}%`), // 部門名での検索
          like(providerDivisions.customId, `%${filter.search}%`), // 部門IDでの検索
        )
      : undefined,
  );

  return await db
    .select({
      id: providerDivisions.id,
      customId: providerDivisions.customId,
      name: providerDivisions.name,
      signature: providerDivisions.signature,
    })
    .from(providerDivisions)
    .where(divisionsSearchConditions)
    .orderBy(desc(providerDivisions.createdAt));
}

// 戻り値の型
export type ListProviderDivisionsType = Awaited<
  ReturnType<typeof listProviderDivisions>
>;
