import { getId } from "@/core/lib/utils/id";
import { db, pointCategories } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用のポイントカテゴリーデータを生成する関数のパラメーター
 */
export interface GenerateTestPointCategoryProps {
  seed?: string;
  name?: string;
  fixed?: boolean;
  displayOrder?: number;
  description?: string;
  createdAt?: Date;
}

/**
 * テスト用のポイントカテゴリーデータを生成する。
 */
export async function generateTestPointCategory(
  props: GenerateTestPointCategoryProps = {},
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(pointCategories)
    .values({
      name: props.name || `テストポイントカテゴリー ${getId()}`,
      description: props.description || "テストカテゴリーの説明",
      fixed: props.fixed || false,
      displayOrder: props.displayOrder || 0,
      createdAt: props.createdAt,
    })
    .returning()
    .get();
}

/**
 * テスト用のポイントカテゴリーデータを複数作成する。
 */
export async function generateTestPointCategories(
  length: number,
  props: (index: number) => GenerateTestPointCategoryProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPointCategory(props(index)),
    ),
  );
}
