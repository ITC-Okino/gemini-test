import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { asc, desc } from "drizzle-orm";

/**
 * 手続きカテゴリの一覧を取得する
 */
export async function listProcessCategories() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const categories = await db
    .select({
      id: contentsProcessCategories.id,
      name: contentsProcessCategories.name,
    })
    .from(contentsProcessCategories)
    .orderBy(
      asc(contentsProcessCategories.displayOrder),
      desc(contentsProcessCategories.createdAt),
    );

  return categories;
}

// 戻り値の型
export type ListProcessCategoriesType = Awaited<
  ReturnType<typeof listProcessCategories>
>;
