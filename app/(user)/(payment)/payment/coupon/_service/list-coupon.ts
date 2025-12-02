import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { DateTime } from "@/core/lib/date";
import {
  ActiveStatusEnum,
  db,
  merchantCouponUsages,
  merchantCoupons,
  merchantStores,
  merchants,
} from "@/db";
import { CouponStatusEnum } from "@/db/schema/coupon.enum";
import { and, asc, desc, eq, gte, isNull, not, or } from "drizzle-orm";

type ListCouponsProps = {
  // 取得可能かどうか
  isUsable: boolean;
};

/**
 * クーポン一覧を取得する
 */
export async function listCoupons({ isUsable }: ListCouponsProps) {
  // 自治体のユーザーとしてログイン済かどうかを確認
  const user = await checkUserWithAccount();

  return await db
    .select({
      id: merchantCoupons.id,
      name: merchantCoupons.name,
      expiresAt: merchantCoupons.expiresAt,
      store: {
        name: merchantStores.name,
        genre: merchantStores.genre,
      },
      usage: {
        id: merchantCouponUsages.id,
        userAccountId: merchantCouponUsages.userAccountId,
        status: merchantCouponUsages.status,
      },
    })
    .from(merchantCoupons)
    .leftJoin(
      merchantCouponUsages,
      eq(merchantCouponUsages.merchantCouponId, merchantCoupons.id),
    )
    .leftJoin(
      merchantStores,
      eq(merchantStores.id, merchantCoupons.merchantStoreId),
    )
    .leftJoin(merchants, eq(merchants.id, merchantStores.merchantId))
    .where(
      and(
        eq(merchantCoupons.status, CouponStatusEnum.ACTIVE), // ステータス有効
        gte(merchantCoupons.expiresAt, DateTime.now().toJSDate()), // 有効期限内
        isUsable
          ? or(
              isNull(merchantCouponUsages.id), // 獲得済みのクーポンが存在しない
              not(eq(merchantCouponUsages.userAccountId, user.userAccount.id)), // ログインユーザーの利用履歴が存在しない
            )
          : eq(merchantCouponUsages.userAccountId, user.userAccount.id), // ログインユーザーの利用履歴が存在する
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE), // 店舗が有効
        eq(merchantStores.published, true), // 店舗が公開中
        eq(merchants.status, ActiveStatusEnum.ACTIVE), // 店舗の所属する加盟店が有効
      ),
    )
    .groupBy(merchantCoupons.id)
    .orderBy(
      isUsable
        ? desc(merchantCoupons.publishedChangedAt) // クーポンは公開日時の降順
        : asc(merchantCouponUsages.status), // UNUSEDを先に表示
      asc(merchantCoupons.expiresAt), // 同じステータス内では有効期限が近いものを先に表示
    );
}

export type ListCouponsReturnType = Awaited<ReturnType<typeof listCoupons>>;
