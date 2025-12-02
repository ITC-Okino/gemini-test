import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, merchantCoupons, merchantStores } from "@/db";
import type { CouponStatus, MerchantCouponType } from "@/db/schema/coupon.enum";
import { and, count, desc, eq, inArray, like, or } from "drizzle-orm";

/**
 * 加盟店のクーポン一覧を取得する
 */
export async function listMerchantCoupons({
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  merchantId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    type?: MerchantCouponType[];
    status?: CouponStatus[];
  };
}) {
  // ユーザー認証・権限チェック
  const user = await checkCurrentUser();
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // ページサイズの上限チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // 検索条件の構築
  const searchConditions = and(
    eq(merchantCoupons.merchantId, merchantId),
    filter.search
      ? or(like(merchantCoupons.name, `%${filter.search}%`))
      : undefined,
    filter.type?.length
      ? inArray(merchantCoupons.type, filter.type)
      : undefined,
    filter.status?.length
      ? inArray(merchantCoupons.status, filter.status)
      : undefined,
  );

  // クーポン一覧と総件数を同時に取得
  const [couponList, [{ count: couponCount }]] = await db.batch([
    db
      .select({
        id: merchantCoupons.id,
        name: merchantCoupons.name,
        type: merchantCoupons.type,
        discountAmount: merchantCoupons.discountAmount,
        expiresAt: merchantCoupons.expiresAt,
        status: merchantCoupons.status,
        merchantStoreName: merchantStores.name,
      })
      .from(merchantCoupons)
      .leftJoin(
        merchantStores,
        eq(merchantCoupons.merchantStoreId, merchantStores.id),
      )
      .where(searchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(merchantCoupons.createdAt)),

    db.select({ count: count() }).from(merchantCoupons).where(searchConditions),
  ]);

  return {
    coupons: couponList,
    count: couponCount,
  };
}

/**
 * クーポン一覧取得関数の戻り値の型
 */
export type ListMerchantCouponsType = Awaited<
  ReturnType<typeof listMerchantCoupons>
>;
