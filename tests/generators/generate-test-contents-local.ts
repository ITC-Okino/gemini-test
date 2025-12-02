import { getId } from "@/core/lib/utils/id";
import { contentsLocal, db } from "@/db";
import type { ContentsStatus, DisplayTarget } from "@/db/schema/contents.enum";
import { seed } from "@ngneat/falso";

/**
 * テスト用の地域情報コンテンツを生成する関数のパラメーター
 */
export interface GenerateTestContentsLocalProps {
  seed?: string;
  title?: string;
  description?: string;
  slug?: string;
  heading?: string;
  imageUrl?: string;
  categoryId?: string | null;
  linkUrl?: string | null;
  status?: ContentsStatus;
  displayTarget?: DisplayTarget;
  memberAgeMin?: number | null;
  memberAgeMax?: number | null;
  residenceArea?: string | null;
  interestedGenres?: string | null;
  married?: boolean | null;
  hasChildren?: boolean | null;
  childAgeMin?: number | null;
  childAgeMax?: number | null;
  childGender?: "MAN" | "WOMAN" | "UNSPECIFIED" | null;
  displayStartAt?: Date | null;
  displayEndAt?: Date | null;
  createdAt?: Date;
}

/**
 * テスト用の地域情報コンテンツを生成する。
 */
export async function generateTestContentsLocal(
  props: GenerateTestContentsLocalProps = {},
) {
  if (props.seed) {
    seed(props.seed);
  }

  // 地域情報コンテンツを作成
  return db
    .insert(contentsLocal)
    .values({
      title: props.title || "テストコンテンツ",
      description: props.description || "テストコンテンツの説明",
      slug: props.slug || `test-content-${getId()}`,
      heading: props.heading || "テストコンテンツの概要",
      imageUrl: props.imageUrl || "https://example.com/image.jpg",
      categoryId: props.categoryId,
      linkUrl: props.linkUrl,
      status: props.status || "ACTIVE",
      displayTarget: props.displayTarget,
      memberAgeMin: props.memberAgeMin,
      memberAgeMax: props.memberAgeMax,
      married: props.married,
      hasChildren: props.hasChildren,
      childGender: props.childGender,
      childAgeMin: props.childAgeMin,
      childAgeMax: props.childAgeMax,
      residenceArea: props.residenceArea,
      interestedGenres: props.interestedGenres,
      displayStartAt: props.displayStartAt,
      displayEndAt: props.displayEndAt,
      createdAt: props.createdAt,
    })
    .returning()
    .get();
}

/**
 * テスト用の地域情報コンテンツを複数作成する。
 */
export async function generateTestContentsLocalList(
  length: number,
  props: (index: number) => GenerateTestContentsLocalProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestContentsLocal(props(index)),
    ),
  );
}
