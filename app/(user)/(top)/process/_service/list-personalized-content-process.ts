import { contentsProcess, contentsProcessCategories, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq, isNotNull } from "drizzle-orm";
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
export async function listPersonalizedContentProcess({
  cache = true,
  cacheRevalidateTime = 86400,
}: ListPersonalizedContentsOptions = {}) {
  // キャッシュキーを作成する（お互い取得時にリレーションしていないためキャッシュキーを分割して効率よく取得可能）
  const contentCacheKey = "all-process-content-list";
  const categoryCacheKey = "all-process-category-list";

  // コンテンツを取得する
  const [contents, categories, personalization] = await Promise.all([
    // コンテンツの一覧を取得する
    cache
      ? unstable_cache(getAllContentProcessList, [contentCacheKey], {
          tags: [contentCacheKey],
          revalidate: cacheRevalidateTime,
        })()
      : getAllContentProcessList(),

    // カテゴリーの一覧を取得する
    cache
      ? unstable_cache(getAllContentProcessCategoryList, [categoryCacheKey], {
          tags: [categoryCacheKey],
          revalidate: cacheRevalidateTime,
        })()
      : getAllContentProcessCategoryList(),

    // パーソナライズ情報を取得する
    getQueryableUserPersonalization(),
  ]);

  // パーソナライズが設定されていない場合は単純なソートで返却
  if (!personalization) {
    return categorizeContentProcesses({
      contents: sortPersonalizedContents(contents),
      categories: sortPersonalizedContents(categories),
    });
  }

  // パーソナライズされたコンテンツを取得
  return categorizeContentProcesses({
    contents: queryPersonalizedContents({
      values: contents,
      personalization,
      defaultSearchCondition: "OR",
    }),
    categories: queryPersonalizedContents({
      values: categories,
      personalization,
      defaultSearchCondition: "OR",
    }),
  });
}

/** 手続きコンテンツを全件取得する */
function getAllContentProcessList() {
  return db
    .select({
      id: contentsProcess.id,
      title: contentsProcess.title,
      status: contentsProcess.status,
      linkUrl: contentsProcess.linkUrl,
      iconUrl: contentsProcess.iconUrl,
      categoryId: contentsProcess.categoryId,
      displayOrder: contentsProcess.displayOrder,
      displayTarget: contentsProcess.displayTarget,
      memberAgeMin: contentsProcess.memberAgeMin,
      memberAgeMax: contentsProcess.memberAgeMax,
      married: contentsProcess.married,
      hasChildren: contentsProcess.hasChildren,
      childGender: contentsProcess.childGender,
      childAgeMin: contentsProcess.childAgeMin,
      childAgeMax: contentsProcess.childAgeMax,
      residenceArea: contentsProcess.residenceArea,
      interestedGenres: contentsProcess.interestedGenres,
      displayStartAt: contentsProcess.displayStartAt,
      displayEndAt: contentsProcess.displayEndAt,
    })
    .from(contentsProcess)
    .where(
      and(
        // 公開中のコンテンツのみ
        eq(contentsProcess.status, ContentsStatusEnum.ACTIVE),

        // リンクは必須
        isNotNull(contentsProcess.linkUrl),

        // アイコンは必須
        isNotNull(contentsProcess.iconUrl),

        // カテゴリーが設定されている場合はカテゴリーのIDが設定されていること
        isNotNull(contentsProcess.categoryId),
      ),
    );
}

/** カテゴリーを全県取得する */
function getAllContentProcessCategoryList() {
  return db
    .select({
      id: contentsProcessCategories.id,
      name: contentsProcessCategories.name,
      displayOrder: contentsProcessCategories.displayOrder,
      displayTarget: contentsProcessCategories.displayTarget,
      memberAgeMin: contentsProcessCategories.memberAgeMin,
      memberAgeMax: contentsProcessCategories.memberAgeMax,
      married: contentsProcessCategories.married,
      hasChildren: contentsProcessCategories.hasChildren,
      childGender: contentsProcessCategories.childGender,
      childAgeMin: contentsProcessCategories.childAgeMin,
      childAgeMax: contentsProcessCategories.childAgeMax,
      residenceArea: contentsProcessCategories.residenceArea,
      interestedGenres: contentsProcessCategories.interestedGenres,
    })
    .from(contentsProcessCategories);
}

/** カテゴリーと手続きをカテゴリーごとにグループ化する */
function categorizeContentProcesses({
  contents,
  categories,
}: {
  contents: Awaited<ReturnType<typeof getAllContentProcessList>>;
  categories: Awaited<ReturnType<typeof getAllContentProcessCategoryList>>;
}) {
  type Response = (typeof categories)[number] & {
    contents: ((typeof contents)[number] & {
      linkUrl: NonNullable<(typeof contents)[number]["linkUrl"]>;
      iconUrl: NonNullable<(typeof contents)[number]["iconUrl"]>;
    })[];
  };

  // カテゴリをあらかじめ「Map」に格納しておき、processes のリストを入れる配列を用意しておく
  // Object ではなく Map を使う理由は、カテゴリの挿入順序が保持されるため
  const categoriesMap = new Map<string, Response>();

  // カテゴリを挿入順に Map にセット
  for (const category of categories) {
    categoriesMap.set(category.id, {
      ...category,
      contents: [],
    });
  }

  // 全ての手続きを1度ループして、該当するカテゴリの processes に格納
  for (const content of contents) {
    // カテゴリが設定されていない場合はスキップ
    if (!content.categoryId) continue;

    // カテゴリが設定されている場合はカテゴリに格納
    const targetCategory = categoriesMap.get(content.categoryId);
    if (!targetCategory) continue;
    targetCategory.contents.push(content as Response["contents"][number]);
  }

  return {
    categorized: Array.from(categoriesMap.values()),
  };
}
