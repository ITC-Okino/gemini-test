import { getCurrentUser } from "@/core/lib/auth/user/current";
import { getAgeFromDateOfBirth } from "@/core/lib/date";
import {
  type SelectFromArrayParams,
  selectFromArray,
} from "@/core/lib/utils/array";
import { type ChildGender, db, userPersonalizations } from "@/db";
import type {
  DisplayTargetType,
  SearchCondition,
} from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { sortPersonalizedContents } from "./sort-personalized-contents";

/**
 * 検索するために必要なコンテンツの型。
 */
export interface QueryPersonalizedContentsValue {
  displayTarget?: DisplayTargetType | null;
  searchCondition?: SearchCondition | null;
  memberAgeMin?: number | null;
  memberAgeMax?: number | null;
  residenceArea?: string | null;
  interestedGenres?: string | null;
  married?: boolean | null;
  hasChildren?: boolean | null;
  childGender?: ChildGender | null;
  childAgeMin?: number | null;
  childAgeMax?: number | null;
  priorityStartAt?: Date | string | null;
  priorityEndAt?: Date | string | null;
  displayStartAt?: Date | string | null;
  displayEndAt?: Date | string | null;
}

/**
 * パーソナライズされたコンテンツをクエリするための関数のパラメーター。
 */
export type QueryPersonalizedContentsProps<
  T extends QueryPersonalizedContentsValue = QueryPersonalizedContentsValue,
> = Omit<SelectFromArrayParams<T>, "where" | "orderBy"> & {
  /**
   * パーソナライズ情報
   */
  personalization: NonNullable<
    Awaited<ReturnType<typeof getQueryableUserPersonalization>>
  >;

  /**
   * デフォルトの検索条件
   *
   * @default null
   */
  defaultSearchCondition?: SearchCondition | null;

  /**
   * マッチしない場合の表示条件
   *
   * - "show" : 表示する
   * - "lower-priority" : 低い優先度で表示する
   * - "hide" : 表示しない
   *
   * @default "lower-priority"
   */
  unmatchedVisibility?: "show" | "lower-priority" | "hide";
};

/**
 * パーソナライズされたコンテンツをクエリするための関数。
 */
export function queryPersonalizedContents<
  T extends QueryPersonalizedContentsValue,
>({
  values,
  limit,
  offset,
  personalization,
  defaultSearchCondition,
  unmatchedVisibility = "lower-priority",
}: QueryPersonalizedContentsProps<T>) {
  /** 生年月日から利用者の年齢を取得する */
  const userAge = personalization.dateOfBirth
    ? getAgeFromDateOfBirth(personalization.dateOfBirth)
    : null;

  /** 条件を検索しない方が良いかどうかを確認する関数 */
  const canCheck = <T>(value: T): value is NonNullable<T> =>
    value !== null && value !== undefined;

  /** 取得しやすいよう整形したコンテンツ */
  const formattedValues = values.map((content) => {
    const {
      displayTarget,
      memberAgeMin,
      memberAgeMax,
      residenceArea,
      interestedGenres,
      married,
      hasChildren,
      childAgeMin,
      childAgeMax,
      childGender,
      searchCondition = defaultSearchCondition,
    } = content;

    // 返却する値
    const result = {
      ...content,
      totalConditions: 0,
      conditionScore: 0,
    };

    // displayTarget が ALL の場合は条件をチェックしない
    if (displayTarget === "ALL") {
      return result;
    }

    // マッチしない場合のスコアを加算
    const unmatchedScore =
      unmatchedVisibility === "show"
        ? 0
        : unmatchedVisibility === "hide"
          ? -1
          : -0.5; // = lower-priority

    // displayTarget が ALL ではないが searchCondition が設定されていない場合は弾く
    if (!searchCondition) {
      result.conditionScore = unmatchedScore;
      return result;
    }

    // 年齢チェック（以上）
    if (canCheck(memberAgeMin)) {
      result.totalConditions += 0.5;
      if (canCheck(userAge) && userAge >= memberAgeMin) {
        result.conditionScore += 0.5;
      }
    }

    // 年齢チェック（未満）
    if (canCheck(memberAgeMax)) {
      result.totalConditions += 0.5;
      if (canCheck(userAge) && userAge < memberAgeMax) {
        result.conditionScore += 0.5;
      }
    }

    // 居住エリアチェック
    if (canCheck(residenceArea)) {
      result.totalConditions += 1;
      if (
        canCheck(personalization.providerArea) &&
        residenceArea.includes(personalization.providerArea)
      ) {
        result.conditionScore += 1;
      }
    }

    // 興味ジャンルチェック
    if (canCheck(interestedGenres)) {
      const contentGenres = formatUniqueNonNullishItemArray(
        interestedGenres.split(","),
        (genre) => genre.trim(),
      );
      const userGenres = personalization.interestedGenres
        ? formatUniqueNonNullishItemArray(
            personalization.interestedGenres.split(","),
            (genre) => genre.trim(),
          )
        : [];

      if (userGenres.length > 0) {
        result.totalConditions += contentGenres.length;

        for (const genre of contentGenres) {
          if (userGenres.includes(genre)) {
            result.conditionScore += 1;
          }
        }

        // ジャンルが一致していない場合はコンディションのみ加算する（条件に含まれていることをカウントしなければいけないため））
      } else {
        result.totalConditions += 1;
      }
    }

    // 結婚チェック
    if (canCheck(married)) {
      result.totalConditions += 1;
      if (
        canCheck(personalization.married) &&
        married === personalization.married
      ) {
        result.conditionScore += 1;
      }
    }

    // 子供の有無チェック
    if (canCheck(hasChildren)) {
      result.totalConditions += 1;
      if (
        canCheck(personalization.hasChildren) &&
        hasChildren === personalization.hasChildren
      ) {
        result.conditionScore += 1;
      }
    }

    // 子供の性別・年齢チェック
    if (
      canCheck(childAgeMin) ||
      canCheck(childAgeMax) ||
      canCheck(childGender)
    ) {
      result.totalConditions += 1.5;

      let totalChildScore = 0;
      let conditionChildScore = 0;

      /** 子供の年齢を取得する */
      const userChildAges = formatUniqueNonNullishItemArray(
        personalization.userChildren,
        (child) =>
          child.dateOfBirth ? getAgeFromDateOfBirth(child.dateOfBirth) : null,
      );

      // 子供の年齢チェック（以上）
      if (canCheck(childAgeMin)) {
        totalChildScore += 0.5;
        if (userChildAges.some((age) => age >= childAgeMin)) {
          conditionChildScore += 0.5;
        }
      }

      // 子供の年齢チェック（未満）
      if (canCheck(childAgeMax)) {
        totalChildScore += 0.5;
        if (userChildAges.some((age) => age < childAgeMax)) {
          conditionChildScore += 0.5;
        }
      }

      // 子供の性別チェック
      if (canCheck(childGender)) {
        totalChildScore += 1;

        /** 子供の性別を取得する */
        const userChildGenders = formatUniqueNonNullishItemArray(
          personalization.userChildren,
          (child) => child.gender,
        );

        if (userChildGenders.some((gender) => gender === childGender)) {
          conditionChildScore += 1;
        }
      }

      // 子供に関しては AND 条件であるため、子供の条件がすべてマッチしているかどうかをチェックする
      // すべてマッチしている場合のみスコアを加算する
      if (totalChildScore === conditionChildScore) {
        result.conditionScore += 1.5;
      }
    }

    // １つも検索条件が設定されていない場合
    if (result.totalConditions === 0) {
      result.conditionScore = unmatchedScore;
      return result;
    }

    // AND の場合はすべて一致していない場合
    if (
      searchCondition === "AND" &&
      result.conditionScore !== result.totalConditions
    ) {
      result.conditionScore = unmatchedScore;
      return result;
    }

    // OR の場合は１つも一致していない場合
    if (
      searchCondition === "OR" &&
      result.conditionScore === 0 // マイナスにはならない
    ) {
      result.conditionScore = unmatchedScore;
      return result;
    }

    // スコアを付与して返却
    return result;
  });

  // 最適な形にソート
  sortPersonalizedContents(formattedValues);

  // スコアが高い順にソート
  return selectFromArray({
    values: formattedValues,
    limit,
    offset,
    where: (content) => content.conditionScore !== -1,
  });
}

/**
 * パーソナライズ情報を取得する。
 */
export async function getQueryableUserPersonalization() {
  const user = await getCurrentUser();

  // ログインしていない場合やパーソナライズが設定されていない場合は null を返す
  if (!user || !user.userAccount?.userPersonalization?.id) {
    return null;
  }

  /** userAccountId から詳細込みのパーソナライズ情報を取得 */
  const personalization = await db.query.userPersonalizations.findFirst({
    columns: {
      id: true,
      married: true,
      hasChildren: true,
      providerArea: true,
      interestedGenres: true,
    },
    with: {
      userChildren: {
        columns: {
          gender: true,
          dateOfBirth: true,
        },
      },
    },
    where: eq(userPersonalizations.userAccountId, user.userAccount.id),
  });

  // パーソナライズ情報が取得できない場合は null を返す
  if (!personalization) {
    return null;
  }

  // パーソナライズ情報を返却
  return {
    ...personalization,
    dateOfBirth: user.userAccount.dateOfBirth,
  };
}

/** 重複を削除し null を除外した配列を作成する関数 */
function formatUniqueNonNullishItemArray<T, R>(
  array: T[],
  acc: (item: T) => R,
) {
  const set = new Set<NonNullable<R>>();

  for (let i = 0; i < array.length; i++) {
    const item = array[i];
    const result = acc(item);
    if (result) set.add(result);
  }

  return [...set];
}
