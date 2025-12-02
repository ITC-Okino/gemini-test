import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db } from "@/db";
import { contentsLocal, contentsLocalCategories } from "@/db/schema/contents";
import {
  ContentsStatusEnum,
  type DisplayTarget,
} from "@/db/schema/contents.enum";
import { and, count, desc, eq, inArray, like, or } from "drizzle-orm";

/**
 * 地域情報の一覧を取得する
 */
export async function listLocal({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    categoryIds?: string[];
    displayTarget?: DisplayTarget[];
    active?: boolean;
  };
} = {}) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // 検索条件の構築
  const localSearchConditions = and(
    filter.search
      ? or(
          like(contentsLocal.title, `%${filter.search}%`),
          eq(contentsLocal.slug, filter.search),
        )
      : undefined,
    filter.displayTarget
      ? inArray(contentsLocal.displayTarget, filter.displayTarget)
      : undefined,
    filter.categoryIds
      ? inArray(contentsLocal.categoryId, filter.categoryIds)
      : undefined,
    // 公開中のみ
    filter.active
      ? eq(contentsLocal.status, ContentsStatusEnum.ACTIVE)
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [localList, [{ count: localCount }]] = await db.batch([
    db
      .select({
        id: contentsLocal.id,
        title: contentsLocal.title,
        description: contentsLocal.description,
        slug: contentsLocal.slug,
        displayTarget: contentsLocal.displayTarget,
        displayStartAt: contentsLocal.displayStartAt,
        status: contentsLocal.status,
        categoryId: contentsLocal.categoryId,
        categoryName: contentsLocalCategories.name,
      })
      .from(contentsLocal)
      .leftJoin(
        contentsLocalCategories,
        eq(contentsLocal.categoryId, contentsLocalCategories.id),
      )
      .where(localSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(contentsLocal.createdAt)),

    db
      .select({ count: count() })
      .from(contentsLocal)
      .leftJoin(
        contentsLocalCategories,
        eq(contentsLocal.categoryId, contentsLocalCategories.id),
      )
      .where(localSearchConditions),
  ]);

  return {
    local: localList,
    count: localCount,
  };
}

// 戻り値の型
export type ListLocalType = Awaited<ReturnType<typeof listLocal>>;
