import { NotFoundError } from "@/core/lib/exceptions";
import {
  contentsLocal,
  contentsLocalBody,
  contentsLocalCategories,
  db,
} from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq, isNull, or } from "drizzle-orm";

/**
 * ローカルコンテンツを1件取得する。
 */
export async function getContentLocal({ slug }: { slug: string }) {
  // コンテンツを取得する
  const content = await db
    .select({
      title: contentsLocal.title,
      body: contentsLocalBody.content,
      createdAt: contentsLocal.createdAt,
      imageUrl: contentsLocal.imageUrl,
      displayStartAt: contentsLocal.displayStartAt,
      displayEndAt: contentsLocal.displayEndAt,
      categoryName: contentsLocalCategories.name,
    })
    .from(contentsLocal)
    .leftJoin(
      contentsLocalBody,
      eq(contentsLocal.id, contentsLocalBody.localId),
    )
    .leftJoin(
      contentsLocalCategories,
      eq(contentsLocal.categoryId, contentsLocalCategories.id),
    )
    .where(
      and(
        eq(contentsLocal.slug, slug),
        eq(contentsLocal.status, ContentsStatusEnum.ACTIVE),
        // リンクが null もしくは空文字の場合のみ取得
        or(isNull(contentsLocal.linkUrl), eq(contentsLocal.linkUrl, "")),
      ),
    )
    .get();

  // コンテンツが存在しない場合は404を返す
  if (!content) {
    throw new NotFoundError();
  }

  return content;
}
