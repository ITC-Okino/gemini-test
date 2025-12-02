import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, merchantCouponUsages, merchantCoupons } from "@/db";
import { MerchantCouponUsageStatusEnum } from "@/db/schema/coupon.enum";
import { and, count, desc, eq, like } from "drizzle-orm";

/**
 * クーポン利用履歴の一覧を取得する
 */
export async function listMerchantCouponUsage({
  merchantId,
  merchantCouponId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  merchantId: string;
  merchantCouponId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
  };
}) {
  const user = await checkCurrentUser();
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // クーポンの存在確認
  const [coupon] = await db
    .select({
      id: merchantCoupons.id,
    })
    .from(merchantCoupons)
    .where(
      and(
        eq(merchantCoupons.id, merchantCouponId),
        eq(merchantCoupons.merchantId, merchantId),
      ),
    );

  if (!coupon) {
    throw new ForbiddenError("クーポンが見つかりません");
  }

  const searchConditions = and(
    eq(merchantCouponUsages.merchantCouponId, merchantCouponId),
    // 利用済みのみ
    eq(merchantCouponUsages.status, MerchantCouponUsageStatusEnum.USED),
    filter.search
      ? like(merchantCouponUsages.merchantStoreName, `%${filter.search}%`)
      : undefined,
  );

  const [usageList, [{ count: usageCount }]] = await db.batch([
    db
      .select({
        id: merchantCouponUsages.id,
        name: merchantCouponUsages.name,
        merchantStoreName: merchantCouponUsages.merchantStoreName,
        discountAmount: merchantCouponUsages.discountAmount,
        usedAt: merchantCouponUsages.usedAt,
      })
      .from(merchantCouponUsages)
      .where(searchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(merchantCouponUsages.createdAt)),

    db
      .select({ count: count() })
      .from(merchantCouponUsages)
      .where(searchConditions),
  ]);

  return {
    usages: usageList,
    count: usageCount,
  };
}

export type ListMerchantCouponUsageType = Awaited<
  ReturnType<typeof listMerchantCouponUsage>
>;
