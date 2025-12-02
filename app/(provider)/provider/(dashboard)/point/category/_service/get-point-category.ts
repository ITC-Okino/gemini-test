import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointCategories } from "@/db";
import { eq } from "drizzle-orm";

/**
 * ポイント種別を1件取得する
 */
export async function getPointCategory({
  pointCategoryId,
}: {
  pointCategoryId: string;
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ポイント種別の情報を取得
  const [pointCategory] = await db
    .select({
      id: pointCategories.id,
      name: pointCategories.name,
      fixed: pointCategories.fixed,
      displayOrder: pointCategories.displayOrder,
      description: pointCategories.description,
      createdAt: pointCategories.createdAt,
    })
    .from(pointCategories)
    .where(eq(pointCategories.id, pointCategoryId));

  if (!pointCategory) {
    throw new Error("Point category not found");
  }

  return pointCategory;
}
