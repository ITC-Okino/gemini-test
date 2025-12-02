import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { eq } from "drizzle-orm";

/**
 * [概要]
 * カテゴリを取得する関数
 */
export async function getContentLocalCategory({ slug }: { slug: string }) {
  const category = await db
    .select({
      id: contentsLocalCategories.id,
      name: contentsLocalCategories.name,
      description: contentsLocalCategories.description,
      imageUrl: contentsLocalCategories.image,
    })
    .from(contentsLocalCategories)
    .where(eq(contentsLocalCategories.slug, slug))
    .get();

  if (!category) {
    throw new Error("カテゴリが見つかりません。");
  }

  return category;
}
