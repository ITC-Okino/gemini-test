import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { and, asc, desc, like } from "drizzle-orm";

/**
 * [概要]
 * 手続きカテゴリ一覧を返す
 */
export async function listContentsProcessCategories({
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
      ? like(contentsProcessCategories.name, `%${filter.search}%`)
      : undefined,
  );

  return await db
    .select({
      id: contentsProcessCategories.id,
      name: contentsProcessCategories.name,
      displayOrder: contentsProcessCategories.displayOrder,
      displayTarget: contentsProcessCategories.displayTarget,
    })
    .from(contentsProcessCategories)
    .where(whereClause)
    .orderBy(
      asc(contentsProcessCategories.displayOrder),
      desc(contentsProcessCategories.createdAt),
    );
}

export type ListContentsProcessCategoriesType = Awaited<
  ReturnType<typeof listContentsProcessCategories>
>;
