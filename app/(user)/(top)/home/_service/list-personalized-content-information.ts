import { DateTime } from "@/core/lib/date";
import { selectFromArray } from "@/core/lib/utils/array";
import { contentsInformation, db } from "@/db";
import { and, eq, gte, lte } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import {
  type QueryPersonalizedContentsProps,
  getQueryableUserPersonalization,
  queryPersonalizedContents,
} from "../../../_service/content/query-personalized-contents";
import { sortPersonalizedContents } from "../../../_service/content/sort-personalized-contents";

/**
 * パーソナライズコンテンツ一覧取得の引数
 */
export type ListPersonalizedContentsOptions = {
  /** @default 3 */
  limit?: number;

  /** @default 3週間前~ */
  range?: {
    /** @default DateTime.now().minus({weeks:3}).toJSDate() */
    from?: Date | null;

    /** @default null */
    to?: Date | null;
  };

  /** @default true */
  cache?: boolean;

  /** @default 86400 （24時間） */
  cacheRevalidateTime?: number;

  /** @default "hide" */
  unmatchedVisibility?: QueryPersonalizedContentsProps["unmatchedVisibility"];
};

/**
 * [概要]
 * パーソナライズしたコンテンツを取得する。
 *
 * [条件]
 * - 表示範囲（検索条件）
 *   - 全体表示
 *     - 優先度はなく、全員に表示
 *   - 優先表示（OR）
 *     - 条件が１つでも合致していれば表示
 *   - 限定表示（AND）
 *     - 条件が全て合致している人にしか表示されない
 *
 * [表示条件]
 * - 本人の年齢 ... 以上 / 未満
 * - 居住エリア ... 文字列
 * - 興味のあるジャンル ... 文字列
 * - 結婚 ... はい / いいえ
 * - 子どもの有無 ...  はい / いいえ
 * - 子どもの性別・年齢（AND）
 *   - 性別 ... 指定なし / 女 / 男
 *   - 年齢 ... 以上 / 未満
 *
 * @see {@link contentsInformation}
 */
export async function listPersonalizedContentInformation({
  limit = 3,
  range: _range,
  cache = true,
  cacheRevalidateTime = 86400,
  unmatchedVisibility = "hide",
}: ListPersonalizedContentsOptions = {}) {
  const now = DateTime.now();

  const {
    from: rangeFrom = now.minus({ weeks: 3 }).toJSDate(),
    to: rangeTo = null,
  } = _range || {};

  /** 全件取得する */
  function getAllContents() {
    return db
      .select({
        id: contentsInformation.id,
        slug: contentsInformation.slug,
        title: contentsInformation.title,
        heading: contentsInformation.heading,
        linkUrl: contentsInformation.linkUrl,
        displayTarget: contentsInformation.displayTarget,
        searchCondition: contentsInformation.searchCondition,
        memberAgeMin: contentsInformation.memberAgeMin,
        memberAgeMax: contentsInformation.memberAgeMax,
        residenceArea: contentsInformation.residenceArea,
        interestedGenres: contentsInformation.interestedGenres,
        married: contentsInformation.married,
        hasChildren: contentsInformation.hasChildren,
        childGender: contentsInformation.childGender,
        childAgeMin: contentsInformation.childAgeMin,
        childAgeMax: contentsInformation.childAgeMax,
        priorityStartAt: contentsInformation.priorityStartAt,
        priorityEndAt: contentsInformation.priorityEndAt,
        displayStartAt: contentsInformation.displayStartAt,
        displayEndAt: contentsInformation.displayEndAt,
      })
      .from(contentsInformation)
      .where(
        and(
          eq(contentsInformation.status, "ACTIVE"),
          rangeFrom ? gte(contentsInformation.createdAt, rangeFrom) : undefined,
          rangeTo ? lte(contentsInformation.createdAt, rangeTo) : undefined,
        ),
      );
  }

  // キャッシュキーを作成する
  const cacheKey = "all-information-content-list";

  // コンテンツを全件取得
  const contents = cache
    ? await unstable_cache(getAllContents, [cacheKey], {
        tags: [cacheKey],
        revalidate: cacheRevalidateTime,
      })()
    : await getAllContents();

  // パーソナライズ情報を取得する
  const personalization = await getQueryableUserPersonalization();

  // パーソナライズが設定されていない場合は単純なソートで返却
  if (!personalization) {
    // displayTarget が ALL になっているもののみ取得する
    return selectFromArray({
      values: sortPersonalizedContents(contents),
      limit,
      where: (value) => value.displayTarget === "ALL",
    });
  }

  // パーソナライズされたコンテンツを取得
  return queryPersonalizedContents({
    values: contents,
    limit,
    personalization,
    unmatchedVisibility,
  });
}
