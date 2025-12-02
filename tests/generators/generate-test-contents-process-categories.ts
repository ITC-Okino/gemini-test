import { getId } from "@/core/lib/utils/id";
import { contentsProcessCategories, db } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用の手続きカテゴリを生成する関数のパラメーター
 */
export interface GenerateTestContentsProcessCategoriesProps {
  seed?: string;
  name?: string;
  displayOrder?: number;
  displayTarget?: "ALL" | "CONDITIONAL";
  memberAgeMin?: number | null;
  memberAgeMax?: number | null;
  married?: boolean | null;
  hasChildren?: boolean | null;
  childAgeMin?: number | null;
  childAgeMax?: number | null;
  childGender?: "MAN" | "WOMAN" | "UNSPECIFIED" | null;
  residenceArea?: string | null;
  interestedGenres?: string | null;
  createdAt?: Date;
}

/**
 * テスト用の手続きカテゴリを生成する。
 */
export async function generateTestContentsProcessCategory(
  props: GenerateTestContentsProcessCategoriesProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  // 手続きカテゴリを作成
  return db
    .insert(contentsProcessCategories)
    .values({
      name: props.name || `テスト手続きカテゴリ ${getId()}`,
      displayOrder: props.displayOrder || 0,
      displayTarget: props.displayTarget || "ALL",
      memberAgeMin: props.memberAgeMin,
      memberAgeMax: props.memberAgeMax,
      married: props.married,
      hasChildren: props.hasChildren,
      childGender: props.childGender,
      childAgeMin: props.childAgeMin,
      childAgeMax: props.childAgeMax,
      residenceArea: props.residenceArea,
      interestedGenres: props.interestedGenres,
      createdAt: props.createdAt,
    })
    .returning()
    .get();
}

/**
 * テスト用の手続きカテゴリを複数作成する。
 */
export async function generateTestContentsProcessCategories(
  length: number,
  props: (index: number) => GenerateTestContentsProcessCategoriesProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestContentsProcessCategory(props(index)),
    ),
  );
}
