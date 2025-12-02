import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { NotFoundError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { contentsLocalCategories } from "@/db/schema/contents";
import { eq } from "drizzle-orm";

type Props = {
  id: string;
};

/**
 * [概要]
 * 地域情報カテゴリを取得する
 */
export async function getContentsLocalCategory({ id }: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const result = await db
    .select({
      id: contentsLocalCategories.id,
      name: contentsLocalCategories.name,
      slug: contentsLocalCategories.slug,
      image: contentsLocalCategories.image,
      description: contentsLocalCategories.description,
    })
    .from(contentsLocalCategories)
    .where(eq(contentsLocalCategories.id, id))
    .get();

  if (!result) {
    throw new NotFoundError("地域情報カテゴリが見つかりません");
  }

  return result;
}
// 戻り値の型
export type GetContentsLocalCategoryType = Awaited<
  ReturnType<typeof getContentsLocalCategory>
>;
