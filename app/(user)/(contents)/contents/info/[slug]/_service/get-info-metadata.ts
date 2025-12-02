import { contentsInformation, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq } from "drizzle-orm";

type GetInfoMetadataProps = {
  slug: string;
};

/**
 * [概要]
 * お知らせのメタデータ情報のみを取得する
 *
 * [詳細]
 * - メタデータに必要な最小限の情報のみを取得
 */
export async function getInfoMetadata({ slug }: GetInfoMetadataProps) {
  const [info] = await db
    .select({
      title: contentsInformation.title,
      heading: contentsInformation.heading,
    })
    .from(contentsInformation)
    .where(
      and(
        eq(contentsInformation.slug, slug),
        eq(contentsInformation.status, ContentsStatusEnum.ACTIVE),
      ),
    );

  if (!info) {
    throw new Error("お知らせが見つかりません。");
  }

  return info;
}
