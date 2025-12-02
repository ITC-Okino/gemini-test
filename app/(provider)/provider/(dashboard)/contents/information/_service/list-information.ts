import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db } from "@/db";
import { contentsInformation } from "@/db/schema/contents";
import {
  ContentsStatusEnum,
  type DisplayTarget,
} from "@/db/schema/contents.enum";
import {
  and,
  count,
  desc,
  eq,
  gt,
  inArray,
  isNull,
  like,
  lte,
  or,
} from "drizzle-orm";

/**
 * お知らせの一覧を取得する
 */
export async function listInformation({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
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

  const now = new Date();

  // 検索条件の構築
  const informationSearchConditions = and(
    filter.search
      ? or(
          like(contentsInformation.title, `%${filter.search}%`),
          eq(contentsInformation.slug, filter.search),
        )
      : undefined,
    filter.displayTarget
      ? inArray(contentsInformation.displayTarget, filter.displayTarget)
      : undefined,
    // 公開中のみ
    filter.active
      ? and(
          // 公開中のみ
          eq(contentsInformation.status, ContentsStatusEnum.ACTIVE),
          // 公開開始日が過去日で、公開終了日が未来のもののみ
          or(
            lte(contentsInformation.displayStartAt, now),
            isNull(contentsInformation.displayStartAt),
          ),
          or(
            gt(contentsInformation.displayEndAt, now),
            isNull(contentsInformation.displayEndAt),
          ),
        )
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [informationList, [{ count: informationCount }]] = await db.batch([
    db
      .select({
        id: contentsInformation.id,
        title: contentsInformation.title,
        slug: contentsInformation.slug,
        displayTarget: contentsInformation.displayTarget,
        displayStartAt: contentsInformation.displayStartAt,
        displayEndAt: contentsInformation.displayEndAt,
        status: contentsInformation.status,
      })
      .from(contentsInformation)
      .where(informationSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(contentsInformation.createdAt)),

    db
      .select({ count: count() })
      .from(contentsInformation)
      .where(informationSearchConditions),
  ]);

  // 現在ページのデータと件数を返す
  return {
    information: informationList,
    count: informationCount,
  };
}

// 戻り値の型
export type ListInformationType = Awaited<ReturnType<typeof listInformation>>;
