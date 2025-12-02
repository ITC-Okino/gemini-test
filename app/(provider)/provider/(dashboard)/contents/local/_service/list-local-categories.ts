"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { contentsLocalCategories, db } from "@/db";
import { asc } from "drizzle-orm";

/**
 * 地域情報カテゴリ一覧を取得する
 */
export async function listLocalCategories() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const categories = await db
    .select({
      id: contentsLocalCategories.id,
      name: contentsLocalCategories.name,
    })
    .from(contentsLocalCategories)
    .orderBy(asc(contentsLocalCategories.displayOrder));

  return categories;
}

// 戻り値の型
export type ListLocalCategoriesType = Awaited<
  ReturnType<typeof listLocalCategories>
>;
