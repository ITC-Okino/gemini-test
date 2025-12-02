import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db } from "@/db";
import {
  contentsProcess,
  contentsProcessCategories,
} from "@/db/schema/contents";
import {
  ContentsStatusEnum,
  type DisplayTarget,
} from "@/db/schema/contents.enum";
import { and, count, desc, eq, inArray, like, or, sql } from "drizzle-orm";

/**
 * 手続きの一覧を取得する
 */
export async function listProcess({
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
  const processSearchConditions = and(
    filter.search
      ? or(like(contentsProcess.title, `%${filter.search}%`))
      : undefined,
    filter.displayTarget
      ? inArray(contentsProcess.displayTarget, filter.displayTarget)
      : undefined,
    filter.categoryIds
      ? inArray(contentsProcess.categoryId, filter.categoryIds)
      : undefined,
    // 公開中のみ
    filter.active
      ? eq(contentsProcess.status, ContentsStatusEnum.ACTIVE)
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [processList, [{ count: processCount }]] = await db.batch([
    db
      .select({
        id: contentsProcess.id,
        title: contentsProcess.title,
        displayTarget: contentsProcess.displayTarget,
        displayStartAt: contentsProcess.displayStartAt,
        status: contentsProcess.status,
        categoryId: contentsProcess.categoryId,
        categoryName: contentsProcessCategories.name,
        displayOrder: contentsProcess.displayOrder,
        frequentlyUsed: contentsProcess.frequentlyUsed,
      })
      .from(contentsProcess)
      .leftJoin(
        contentsProcessCategories,
        eq(contentsProcess.categoryId, contentsProcessCategories.id),
      )
      .where(processSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(
        sql`${contentsProcess.displayOrder} ASC NULLS LAST`,
        desc(contentsProcess.createdAt),
      ),

    db
      .select({ count: count() })
      .from(contentsProcess)
      .leftJoin(
        contentsProcessCategories,
        eq(contentsProcess.categoryId, contentsProcessCategories.id),
      )
      .where(processSearchConditions),
  ]);

  return {
    process: processList,
    count: processCount,
  };
}

// 戻り値の型
export type ListProcessType = Awaited<ReturnType<typeof listProcess>>;
