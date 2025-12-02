import { getCurrentUser } from "@/core/lib/auth/user/current";
import { ActiveStatusEnum } from "@/db";
import { merchants } from "@/db";
import { merchantStores } from "@/db";
import { db } from "@/db";
import { and, eq, inArray } from "drizzle-orm";
import { forbidden } from "next/navigation";
import { cache } from "react";
import type { StoreUserAccess } from "./get-store-user-access";
import {
  type StoreUserAccessResult,
  storeUserAccessSelector,
} from "./store-user-access-selector";

/**
 * 店舗にアクセスできるかどうかを確認した際のユーザー情報の型。
 */
export type StoresUserAccess = Omit<StoreUserAccess, "store"> & {
  stores: StoreUserAccessResult[];
};

/**
 * ログインしているユーザーに紐づく全ての店舗情報を取得する。
 *
 * NOTE: 引数にオブジェクトは渡さない
 */
const getStoresUsersAccessWithCache = cache(async () => {
  // ログインユーザーを取得
  const user = await getCurrentUser();

  // ログインしていない場合
  if (!user || !user.email) {
    return null;
  }

  let stores: StoreUserAccessResult[] | undefined;

  // 加盟店管理者かどうか
  if (user.merchantMember) {
    stores = await db
      .select(storeUserAccessSelector)
      .from(merchantStores)
      // innerJoin にすることで merchant と store に関連性がない場合は取得できないようになる
      .innerJoin(merchants, eq(merchants.id, merchantStores.merchantId))
      .where(
        and(
          eq(merchants.id, user.merchantMember.merchant.id),

          // 加盟店のチェック（fetchSessionUser 時点で弾いてこのチェックはなくても良いようにしたい）
          eq(merchants.status, ActiveStatusEnum.ACTIVE),

          // 店舗のチェック（merchantStoreMember は存在しなくても問題ないためチェックしない）
          eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        ),
      );
  }

  // この時点で店舗情報ができていないが店舗担当者の情報がある場合
  if ((!stores || stores.length === 0) && user.merchantStoreMembers) {
    const merchantStoreIds = [
      ...new Set(
        user.merchantStoreMembers.map((member) => member.merchantStore.id),
      ),
    ];

    if (merchantStoreIds.length > 0) {
      stores = await db
        .select(storeUserAccessSelector)
        .from(merchantStores)
        // innerJoin にすることで merchant と store に関連性がない場合は取得できないようになる
        .innerJoin(merchants, eq(merchants.id, merchantStores.merchantId))
        .where(
          and(
            inArray(merchantStores.id, merchantStoreIds),

            // 店舗のチェックは不要（店舗と店舗担当者のステータスが ACTIVE ではない場合 fetchSessionUser 時点で取得されない）

            // 加盟店のチェック（merchantMember は存在しなくても問題ないためチェックしない））
            eq(merchants.status, ActiveStatusEnum.ACTIVE),
          ),
        );
    }
  }

  if (!stores || stores.length === 0) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    stores,
    merchantMember: user.merchantMember,
    merchantStoreMembers: user.merchantStoreMembers,
  } satisfies StoresUserAccess;
});

/**
 * 店舗にアクセスできるかどうかを確認する際のオプション。
 */
type StoreUserAccessOptions = {
  /**
   * 店舗が非公開の場合に ForbiddenError を返すかどうか。
   *
   * @default false
   */
  checkPublished?: boolean;
};

/**
 * 店舗にアクセスできるかどうかを確認して返す。\
 * ログインしていない場合、もしくは、店舗担当者情報がない場合は null を返す。
 */
export async function getStoresUserAccess(
  options: StoreUserAccessOptions = {},
) {
  const user = await getStoresUsersAccessWithCache();

  if (!user) {
    return null;
  }

  if (!options.checkPublished) {
    return user;
  }

  const publishedStores = user.stores.filter((store) => store.published);
  if (publishedStores.length === 0) {
    return null;
  }

  return {
    ...user,
    stores: publishedStores,
  };
}

/**
 * 店舗にアクセスできるかどうかを確認して返す。\
 * ログインしていない場合、もしくは、店舗担当者情報がない場合は ForbiddenError を返す。
 */
export async function checkStoresUserAccess(
  options: StoreUserAccessOptions = {},
) {
  const user = await getStoresUserAccess(options);

  if (!user) {
    forbidden();
  }

  return user;
}
