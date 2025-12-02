"use server";

import { db, pointCategories } from "@/db";
import { and, eq, not } from "drizzle-orm";

/**
 * ポイント種別名の重複チェックを行う
 * @param name チェックするポイント種別名
 * @param options.excludeId 除外するID（更新時に自身を除外するために使用）
 * @returns 重複がない場合はtrue、重複がある場合はfalse
 */
export async function checkUniquePointCategoryNameAction(
  name: string,
  options: {
    excludeId?: string;
  } = {},
): Promise<boolean> {
  // 重複チェック
  const existing = await db
    .select({ id: pointCategories.id })
    .from(pointCategories)
    .where(
      and(
        eq(pointCategories.name, name),
        // 除外IDが指定されている場合は、そのレコードを除外
        options.excludeId
          ? not(eq(pointCategories.id, options.excludeId))
          : undefined,
      ),
    )
    .get();

  return !existing;
}
