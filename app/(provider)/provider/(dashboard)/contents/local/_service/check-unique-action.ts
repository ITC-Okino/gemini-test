"use server";

import { contentsLocal, db } from "@/db";
import { eq } from "drizzle-orm";

/**
 * スラッグの重複チェック
 */
export async function checkUniqueSlug(slug: string): Promise<boolean> {
  const [existing] = await db
    .select({
      id: contentsLocal.id,
    })
    .from(contentsLocal)
    .where(eq(contentsLocal.slug, slug));

  return !existing;
}
