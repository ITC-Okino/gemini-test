import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { and, asc, desc, like } from "drizzle-orm";

/**
 * [概要]
 * 地域情報カテゴリ一覧を返す
 */
export async function listContentsLocalCategories({
  filter = {},
}: { filter?: { search?: string } }) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const whereClause = and(
    filter.search
      ? like(contentsLocalCategories.name, `%${filter.search}%`)
      : undefined,
  );

  return await db
    .select()
    .from(contentsLocalCategories)
    .where(whereClause)
    .orderBy(
      asc(contentsLocalCategories.displayOrder),
      desc(contentsLocalCategories.createdAt),
    );
}
export type ListContentsLocalCategoriesType = Awaited<
  ReturnType<typeof listContentsLocalCategories>
>;
