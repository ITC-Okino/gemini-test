import { getUserWithAccount } from "@/app/(user)/_service/provider/get-user-with-account";
import { DateTime } from "@/core/lib/date";
import {
  ActiveStatusEnum,
  db,
  merchantCouponUsages,
  merchantCoupons,
  merchantStores,
  merchants,
} from "@/db";
import {
  CouponStatusEnum,
  MerchantCouponUsageStatusEnum,
} from "@/db/schema/coupon.enum";
import { and, eq, gte, isNull, not, or } from "drizzle-orm";

type GetStoreProps = {
  storeId: string;
};

/**
 * [概要]
 * 指定された店舗情報を取得する
 *
 * [詳細]
 * - 指定された自治体の店舗情報を取得する
 */
export async function getStore({ storeId }: GetStoreProps) {
  const user = await getUserWithAccount();
  const isLogin = !!user?.userAccount;

  const [[store], coupons] = await db.batch([
    db
      .select({
        id: merchantStores.id,
        name: merchantStores.name,
        genre: merchantStores.genre,
        description: merchantStores.description,
        zip: merchantStores.zip,
        prefecture: merchantStores.prefecture,
        city: merchantStores.city,
        address1: merchantStores.address1,
        latitude: merchantStores.latitude,
        longitude: merchantStores.longitude,
        googleMapUrl: merchantStores.googleMapUrl,
        access: merchantStores.access,
        tel: merchantStores.tel,
        email: merchantStores.email,
        url: merchantStores.url,
        closedDay: merchantStores.closedDay,
        businessHours: merchantStores.businessHours,
      })
      .from(merchantStores)
      .leftJoin(merchants, eq(merchants.id, merchantStores.merchantId))
      .where(
        and(
          eq(merchantStores.id, storeId),
          eq(merchantStores.published, true),
          eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
          eq(merchants.status, ActiveStatusEnum.ACTIVE),
        ),
      ),
    db
      .select({
        id: merchantCoupons.id,
        name: merchantCoupons.name,
        expiresAt: merchantCoupons.expiresAt,
      })
      .from(merchantCoupons)
      .leftJoin(
        merchantCouponUsages,
        eq(merchantCouponUsages.merchantCouponId, merchantCoupons.id),
      )
      .where(
        and(
          eq(merchantCoupons.merchantStoreId, storeId), // 店舗IDが一致
          eq(merchantCoupons.status, CouponStatusEnum.ACTIVE), // ステータス有効
          gte(merchantCoupons.expiresAt, DateTime.utc().toJSDate()), // 有効期限内
          // 利用済でない
          isLogin
            ? or(
                isNull(merchantCouponUsages.id), // 利用履歴がない
                not(
                  eq(merchantCouponUsages.userAccountId, user.userAccount.id),
                ), // ログインユーザーの利用履歴でない
                eq(
                  merchantCouponUsages.status,
                  MerchantCouponUsageStatusEnum.UNUSED,
                ), // 利用履歴が未利用
              )
            : undefined,
        ),
      )
      .groupBy(merchantCoupons.id),
  ]);

  if (!store) {
    throw new Error("店舗が見つかりません。");
  }

  return {
    store,
    coupons,
    isLogin,
  };
}

/**
 * 店舗情報の型。
 */
export type GetStoreReturnType = Awaited<ReturnType<typeof getStore>>;
