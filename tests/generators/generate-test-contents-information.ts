import { getId } from "@/core/lib/utils/id";
import { contentsInformation, db } from "@/db";
import type {
  ContentsStatus,
  DisplayTarget,
  SearchCondition,
} from "@/db/schema/contents.enum";
import { seed } from "@ngneat/falso";

/**
 * テスト用のコンテンツ情報を生成する関数のパラメーター
 */
export interface GenerateTestContentsInformationProps {
  seed?: string;
  title?: string;
  slug?: string;
  heading?: string;
  linkUrl?: string | null;
  status?: ContentsStatus;
  searchCondition?: SearchCondition;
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
  priorityPeriod?: number | null;
  priorityStartAt?: Date | null;
  priorityEndAt?: Date | null;
  displayStartAt?: Date | null;
  displayEndAt?: Date | null;
  createdAt?: Date;
}

/**
 * テスト用のコンテンツ情報を生成する。
 */
export async function generateTestContentsInformation(
  props: GenerateTestContentsInformationProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  // コンテンツ情報を作成
  return db
    .insert(contentsInformation)
    .values({
      title: props.title || "テストコンテンツ",
      slug: props.slug || `test-content-${getId()}`,
      heading: props.heading || "テストコンテンツの概要",
      linkUrl: props.linkUrl,
      status: props.status || "ACTIVE",
      searchCondition: props.searchCondition,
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
      priorityPeriod: props.priorityPeriod || 0,
      priorityStartAt: props.priorityStartAt,
      priorityEndAt: props.priorityEndAt,
      displayStartAt: props.displayStartAt,
      displayEndAt: props.displayEndAt,
      createdAt: props.createdAt,
    })
    .returning()
    .get();
}

/**
 * テスト用のコンテンツ情報を複数作成する。
 */
export async function generateTestContentsInformationList(
  length: number,
  props: (index: number) => GenerateTestContentsInformationProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestContentsInformation(props(index)),
    ),
  );
}
