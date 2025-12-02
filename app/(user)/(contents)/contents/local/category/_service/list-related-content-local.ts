import { db } from "@/db";
import { contentsLocal } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq } from "drizzle-orm";

/** カテゴリIDから関連するコンテンツを取得する */
export function listRelatedContentLocal({
  categoryId,
}: { categoryId: string }) {
  return db
    .select({
      id: contentsLocal.id,
      slug: contentsLocal.slug,
      title: contentsLocal.title,
      description: contentsLocal.description,
      imageUrl: contentsLocal.imageUrl,
      linkUrl: contentsLocal.linkUrl,
    })
    .from(contentsLocal)
    .where(
      and(
        eq(contentsLocal.categoryId, categoryId),
        eq(contentsLocal.status, ContentsStatusEnum.ACTIVE),
      ),
    );
}
