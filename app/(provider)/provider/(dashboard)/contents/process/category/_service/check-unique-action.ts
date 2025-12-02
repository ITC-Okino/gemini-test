"use server";

import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { eq } from "drizzle-orm";

/**
 * カテゴリ名の重複チェック
 */
export async function checkUniqueName(name: string): Promise<boolean> {
  const [existing] = await db
    .select()
    .from(contentsProcessCategories)
    .where(eq(contentsProcessCategories.name, name))
    .limit(1);
  return !existing;
}
