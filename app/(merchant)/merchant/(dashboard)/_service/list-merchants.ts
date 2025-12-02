import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, merchants } from "@/db";
import { and, count, desc, eq, like, or } from "drizzle-orm";

/**
 * 加盟店（Merchant）一覧を返す
 */
export async function listMerchants({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string; // 検索キーワード
    status?: "ACTIVE" | "INACTIVE"; // ステータスでのフィルタリング
  };
} = {}) {
  // ユーザーの認証チェック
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

  // where 条件
  const whereClause = and(
    filter.search
      ? or(
          eq(merchants.customId, filter.search),
          like(merchants.name, `%${filter.search}%`),
        )
      : undefined,
    filter.status ? eq(merchants.status, filter.status) : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [merchantList, [merchantCount]] = await db.batch([
    db
      .select({
        id: merchants.id,
        customId: merchants.customId,
        name: merchants.name,
        zip: merchants.zip,
        prefecture: merchants.prefecture,
        city: merchants.city,
        address1: merchants.address1,
        tel: merchants.tel,
        status: merchants.status,
        createdAt: merchants.createdAt,
      })
      .from(merchants)
      .where(whereClause)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(merchants.createdAt)),
    db.select({ count: count() }).from(merchants).where(whereClause),
  ]);

  // 現在ページのデータと件数を返す
  return {
    data: merchantList,
    count: merchantCount.count,
  };
}

// 戻り値の型
export type ListMerchantsType = Awaited<ReturnType<typeof listMerchants>>;
