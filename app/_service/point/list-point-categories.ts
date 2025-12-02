import { db, pointCategories } from "@/db";
import { asc } from "drizzle-orm";

/**
 * ポイントカテゴリの一覧を取得する
 */
export async function listPointCategories() {
  // 権限チェック不要

  return db
    .select({
      id: pointCategories.id,
      name: pointCategories.name,
    })
    .from(pointCategories)
    .orderBy(asc(pointCategories.displayOrder));
}

export type ListPointCategoriesType = Awaited<
  ReturnType<typeof listPointCategories>
>;
