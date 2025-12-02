import { getId } from "@/core/lib/utils/id";
import { contentsLocalCategories, db } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用の地域情報カテゴリを生成する関数のパラメーター
 */
export interface GenerateTestContentsLocalCategoriesProps {
  seed?: string;
  name?: string;
  slug?: string;
  image?: string;
  displayOrder?: number;
  description?: string;
  createdAt?: Date;
}

/**
 * テスト用の地域情報カテゴリを生成する。
 */
export async function generateTestContentsLocalCategory(
  props: GenerateTestContentsLocalCategoriesProps = {},
) {
  if (props.seed) {
    seed(props.seed);
  }

  // 地域情報カテゴリを作成
  return db
    .insert(contentsLocalCategories)
    .values({
      name: props.name || `テスト地域情報カテゴリ ${getId()}`,
      slug: props.slug || `test-local-category-${getId()}`,
      image: props.image || `https://picsum.photos/seed/${getId()}/200/300`,
      displayOrder: props.displayOrder || 0,
      description: props.description || "テスト地域情報カテゴリの説明文です。",
      createdAt: props.createdAt,
    })
    .returning()
    .get();
}

/**
 * テスト用の地域情報カテゴリを複数作成する。
 */
export async function generateTestContentsLocalCategories(
  length: number,
  props: (index: number) => GenerateTestContentsLocalCategoriesProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestContentsLocalCategory(props(index)),
    ),
  );
}
