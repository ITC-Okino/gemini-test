import { contentsLocal, contentsLocalCategories, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import {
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

  /** @default true */
  cache?: boolean;

  /** @default 86400 （24時間） */
  cacheRevalidateTime?: number;
};

/**
 * [概要]
 * パーソナライズしたコンテンツを取得する。
 *
 * [並び替え条件]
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
export async function listPersonalizedContentLocal({
  limit,
  cache = true,
  cacheRevalidateTime = 86400,
}: ListPersonalizedContentsOptions = {}) {
  // キャッシュキーを作成する（お互い取得時にリレーションしていないためキャッシュキーを分割して効率よく取得可能）
  const contentCacheKey = "all-local-content-list";
  const categoryCacheKey = "all-local-category-list";

  // コンテンツを取得する
  const [contents, categories, personalization] = await Promise.all([
    // コンテンツの一覧を取得する
    cache
      ? unstable_cache(getAllContentLocalList, [contentCacheKey], {
          tags: [contentCacheKey],
          revalidate: cacheRevalidateTime,
        })()
      : getAllContentLocalList(),

    // カテゴリーの一覧を取得する
    cache
      ? unstable_cache(getAllContentLocalCategoryList, [categoryCacheKey], {
          tags: [categoryCacheKey],
          revalidate: cacheRevalidateTime,
        })()
      : getAllContentLocalCategoryList(),

    // パーソナライズ情報を取得する
    getQueryableUserPersonalization(),
  ]);

  // パーソナライズが設定されていない場合は単純なソートで返却
  if (!personalization) {
    return categorizeLocalContents({
      maxContentCount: limit,
      contents: sortPersonalizedContents(contents),
      categories: sortPersonalizedContents(categories),
    });
  }

  // パーソナライズされたコンテンツを取得
  return categorizeLocalContents({
    maxContentCount: limit,
    contents: queryPersonalizedContents({
      values: contents,
      personalization,
      defaultSearchCondition: "OR",
    }),
    categories: sortPersonalizedContents(categories),
  });
}

/** コンテンツローカルの戻り値 */
export type ListPersonalizedContentLocalResponse = Awaited<
  ReturnType<typeof listPersonalizedContentLocal>
>;

/** 地域情報コンテンツを全件取得する */
function getAllContentLocalList() {
  return db
    .select({
      id: contentsLocal.id,
      slug: contentsLocal.slug,
      status: contentsLocal.status,
      title: contentsLocal.title,
      description: contentsLocal.description,
      linkUrl: contentsLocal.linkUrl,
      imageUrl: contentsLocal.imageUrl,
      categoryId: contentsLocal.categoryId,
      displayTarget: contentsLocal.displayTarget,
      memberAgeMin: contentsLocal.memberAgeMin,
      memberAgeMax: contentsLocal.memberAgeMax,
      married: contentsLocal.married,
      hasChildren: contentsLocal.hasChildren,
      childGender: contentsLocal.childGender,
      childAgeMin: contentsLocal.childAgeMin,
      childAgeMax: contentsLocal.childAgeMax,
      residenceArea: contentsLocal.residenceArea,
      interestedGenres: contentsLocal.interestedGenres,
      displayStartAt: contentsLocal.displayStartAt,
      displayEndAt: contentsLocal.displayEndAt,
    })
    .from(contentsLocal)
    .where(
      and(
        // 公開中のコンテンツのみ
        eq(contentsLocal.status, ContentsStatusEnum.ACTIVE),
      ),
    );
}

/** カテゴリーを全県取得する */
function getAllContentLocalCategoryList() {
  return db
    .select({
      id: contentsLocalCategories.id,
      slug: contentsLocalCategories.slug,
      name: contentsLocalCategories.name,
      imageUrl: contentsLocalCategories.image,
      displayOrder: contentsLocalCategories.displayOrder,
    })
    .from(contentsLocalCategories);
}

/** カテゴリーと手続きをカテゴリーごとにグループ化する */
function categorizeLocalContents({
  contents,
  categories,
  maxContentCount = 3,
}: {
  contents: Awaited<ReturnType<typeof getAllContentLocalList>>;
  categories: Awaited<ReturnType<typeof getAllContentLocalCategoryList>>;
  maxContentCount?: number;
}) {
  type Response = (typeof categories)[number] & { locals: typeof contents };

  // カテゴリをあらかじめ「Map」に格納しておき, locals のリストを入れる配列を用意しておく
  // Object ではなく Map を使う理由は、カテゴリの挿入順序が保持されるため
  const categoriesMap = new Map<string | "uncategorized", Response>();
  const uncategorized = <typeof contents>[];

  // カテゴリを挿入順に Map にセット
  for (const category of categories) {
    categoriesMap.set(category.id, {
      ...category,
      locals: [],
    });
  }

  function isMaxContent(locals: typeof contents) {
    return locals.length >= maxContentCount;
  }

  // 全ての locals をループして、カテゴリに格納する
  for (const content of contents) {
    // カテゴリが設定されていない場合は uncategorized に格納
    if (!content.categoryId) {
      if (!isMaxContent(uncategorized)) {
        uncategorized.push(content);
      }
      continue;
    }

    // カテゴリが設定されている場合はカテゴリに格納
    const targetCategory = categoriesMap.get(content.categoryId);
    if (targetCategory) {
      if (!isMaxContent(targetCategory.locals)) {
        targetCategory.locals.push(content);
      }
    }
  }

  return {
    categorized: Array.from(categoriesMap.values()),
    uncategorized: uncategorized,
  };
}
