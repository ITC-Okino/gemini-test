"use server";

import { db } from "@/db";
import { contentsInformation } from "@/db/schema/contents";
import { eq } from "drizzle-orm";

/**
 * [概要]
 * スラッグのユニーク性をチェックする
 * ユニークな場合はtrue
 */
export async function checkUniqueSlug(slug: string) {
  const result = await db
    .select({
      id: contentsInformation.id,
    })
    .from(contentsInformation)
    .where(eq(contentsInformation.slug, slug))
    .get();

  return !result;
}
