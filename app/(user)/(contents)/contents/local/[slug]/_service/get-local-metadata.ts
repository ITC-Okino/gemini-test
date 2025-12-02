import { contentsLocal, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq } from "drizzle-orm";

type GetLocalMetadataProps = {
  slug: string;
};

/**
 * [概要]
 * 地域情報記事のメタデータ情報のみを取得する
 *
 * [詳細]
 * - メタデータに必要な最小限の情報のみを取得
 */
export async function getLocalMetadata({ slug }: GetLocalMetadataProps) {
  const [local] = await db
    .select({
      title: contentsLocal.title,
      description: contentsLocal.description,
      imageUrl: contentsLocal.imageUrl,
    })
    .from(contentsLocal)
    .where(
      and(
        eq(contentsLocal.slug, slug),
        eq(contentsLocal.status, ContentsStatusEnum.ACTIVE),
      ),
    );

  if (!local) {
    throw new Error("記事が見つかりません。");
  }

  return local;
}
