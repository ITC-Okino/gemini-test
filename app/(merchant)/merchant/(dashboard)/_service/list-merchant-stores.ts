import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, merchantStores } from "@/db";
import { and, count, eq, like, or } from "drizzle-orm";

/**
 * 加盟店（Merchant）の店舗一覧を返す
 */
export async function listMerchantStores({
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  merchantId: string;
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string; // 店舗名の部分一致および端末IDの完全一致検索
    status?: "ACTIVE" | "INACTIVE"; // ステータスでのフィルタリング
  };
}) {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店管理者とその上位権限のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  const whereClause = and(
    eq(merchantStores.merchantId, merchantId),
    filter.search
      ? or(
          like(merchantStores.name, `%${filter.search}%`),
          eq(merchantStores.terminalId, filter.search),
        )
      : undefined,
    filter.status ? eq(merchantStores.status, filter.status) : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [stores, [storeCount]] = await db.batch([
    db
      .select({
        id: merchantStores.id,
        merchantId: merchantStores.merchantId,
        name: merchantStores.name,
        genre: merchantStores.genre,
        zip: merchantStores.zip,
        prefecture: merchantStores.prefecture,
        city: merchantStores.city,
        address1: merchantStores.address1,
        tel: merchantStores.tel,
        terminalId: merchantStores.terminalId,
        status: merchantStores.status,
        published: merchantStores.published,
        createdAt: merchantStores.createdAt,
      })
      .from(merchantStores)
      .where(whereClause)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(merchantStores.createdAt),
    db.select({ count: count() }).from(merchantStores).where(whereClause),
  ]);

  return { data: stores, count: storeCount.count };
}

// 戻り値の型
export type ListMerchantStoresType = Awaited<
  ReturnType<typeof listMerchantStores>
>;
