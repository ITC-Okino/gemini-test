import { contentsProcess, db } from "@/db";
import type { ContentsStatus, DisplayTarget } from "@/db/schema/contents.enum";
import { seed } from "@ngneat/falso";

/**
 * テスト用の手続きコンテンツを生成する関数のパラメーター
 */
export interface GenerateTestContentsProcessProps {
  seed?: string;
  title?: string;
  linkUrl?: string | null;
  iconUrl?: string | null;
  status?: ContentsStatus;
  frequentlyUsed?: boolean;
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
  displayOrder?: number | null;
  categoryId?: string | null;
  createdAt?: Date;
}

/**
 * テスト用の手続きコンテンツを生成する。
 */
export async function generateTestContentsProcess(
  props: GenerateTestContentsProcessProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  // 手続きコンテンツを作成
  return db
    .insert(contentsProcess)
    .values({
      title: props.title || "テスト手続きコンテンツ",
      linkUrl: props.linkUrl,
      iconUrl: props.iconUrl,
      status: props.status || "ACTIVE",
      frequentlyUsed: props.frequentlyUsed || false,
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
      displayStartAt: props.displayStartAt,
      displayEndAt: props.displayEndAt,
      displayOrder: props.displayOrder,
      categoryId: props.categoryId,
      createdAt: props.createdAt,
    })
    .returning()
    .get();
}

/**
 * テスト用の手続きコンテンツを複数作成する。
 */
export async function generateTestContentsProcesses(
  length: number,
  props: (index: number) => GenerateTestContentsProcessProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestContentsProcess(props(index)),
    ),
  );
}
