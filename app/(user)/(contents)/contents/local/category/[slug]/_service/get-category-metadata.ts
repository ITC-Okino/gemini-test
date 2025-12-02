import { contentsLocalCategories, db } from "@/db";
import { eq } from "drizzle-orm";

type GetCategoryMetadataProps = {
  slug: string;
};

/**
 * [概要]
 * 地域情報カテゴリのメタデータ情報のみを取得する
 *
 * [詳細]
 * - メタデータに必要な最小限の情報のみを取得
 */
export async function getCategoryMetadata({ slug }: GetCategoryMetadataProps) {
  const [category] = await db
    .select({
      name: contentsLocalCategories.name,
      description: contentsLocalCategories.description,
      image: contentsLocalCategories.image,
    })
    .from(contentsLocalCategories)
    .where(eq(contentsLocalCategories.slug, slug));

  if (!category) {
    throw new Error("カテゴリが見つかりません。");
  }

  return category;
}
