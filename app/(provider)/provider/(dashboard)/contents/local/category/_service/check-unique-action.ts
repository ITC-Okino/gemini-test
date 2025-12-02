"use server";

import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { eq } from "drizzle-orm";

/**
 * [概要]
 * スラッグのユニーク性をチェックする
 * ユニークな場合はtrue
 */
export async function checkUniqueSlug(slug: string) {
  const result = await db
    .select({
      id: contentsLocalCategories.id,
    })
    .from(contentsLocalCategories)
    .where(eq(contentsLocalCategories.slug, slug))
    .get();

  return !result;
}

/**
 * [概要]
 * カテゴリ名のユニーク性をチェックする
 * ユニークな場合はtrue
 */
export async function checkUniqueName(name: string) {
  const result = await db
    .select({
      id: contentsLocalCategories.id,
    })
    .from(contentsLocalCategories)
    .where(eq(contentsLocalCategories.name, name))
    .get();

  return !result;
}
