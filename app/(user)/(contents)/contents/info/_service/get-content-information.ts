import { NotFoundError } from "@/core/lib/exceptions";
import { contentsInformation, contentsInformationBody, db } from "@/db";
import { and, eq, isNull, or } from "drizzle-orm";

/**
 * コンテンツ情報を1件取得する。
 */
export async function getContentInformation({ slug }: { slug: string }) {
  const content = await db
    .select({
      title: contentsInformation.title,
      body: contentsInformationBody.content,
      createdAt: contentsInformation.createdAt,
    })
    .from(contentsInformation)
    .leftJoin(
      contentsInformationBody,
      eq(contentsInformation.id, contentsInformationBody.informationId),
    )
    .where(
      and(
        eq(contentsInformation.slug, slug),
        eq(contentsInformation.status, "ACTIVE"),
        // リンクが null もしくは空文字の場合のみ取得
        or(
          isNull(contentsInformation.linkUrl),
          eq(contentsInformation.linkUrl, ""),
        ),
      ),
    )
    .get();

  // コンテンツが存在しない場合は404を返す
  if (!content) {
    throw new NotFoundError();
  }

  return content;
}
