import { db } from "@/db";
import { contentsProcess } from "@/db/schema/contents";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { unstable_cache } from "next/cache";

type Props = {
  /** @default true */
  cache?: boolean;
};

/**
 * よく使われる手続きコンテンツのリストを取得する
 *
 * @returns よく使われる手続きコンテンツのリスト
 */
export async function listFrequentlyUsedContentProcess({
  cache = true,
}: Props = {}) {
  async function getProcesses() {
    // クエリを作成
    const result = await db
      .select({
        id: contentsProcess.id,
        title: contentsProcess.title,
        linkUrl: contentsProcess.linkUrl,
        iconUrl: contentsProcess.iconUrl,
      })
      .from(contentsProcess)
      .where(
        and(
          // よく使われるフラグがtrueのもののみ
          eq(contentsProcess.frequentlyUsed, true),

          // 公開中のコンテンツのみ
          eq(contentsProcess.status, ContentsStatusEnum.ACTIVE),

          // リンクは必須
          isNotNull(contentsProcess.linkUrl),

          // アイコンは必須
          isNotNull(contentsProcess.iconUrl),
        ),
      )
      .orderBy(
        desc(contentsProcess.displayOrder),
        desc(contentsProcess.displayStartAt),
      );

    // 結果を返す
    return result as ((typeof result)[number] & {
      // Where句 で絞り込み済み
      linkUrl: string;
      iconUrl: string;
    })[];
  }

  const cacheKey = "frequently-used-content-process"; // キャッシュの名前
  const cacheTag = "all-process-content-list"; // キャッシュをクリアするためのタグ
  return cache
    ? unstable_cache(getProcesses, [cacheKey], { tags: [cacheTag] })()
    : getProcesses();
}

/**
 * よく使われる手続きコンテンツのリストの型
 */
export type FrequentlyUsedContentProcessListResult = Awaited<
  ReturnType<typeof listFrequentlyUsedContentProcess>
>;
