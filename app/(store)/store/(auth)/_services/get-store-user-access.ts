import { getCurrentUser } from "@/core/lib/auth/user/current";
import type { SessionUser } from "@/core/lib/auth/user/session";
import { ActiveStatusEnum } from "@/db";
import { merchants } from "@/db";
import { merchantStores } from "@/db";
import { db } from "@/db";
import { and, eq } from "drizzle-orm";
import { forbidden } from "next/navigation";
import { cache } from "react";
import {
  type StoreUserAccessResult,
  storeUserAccessSelector,
} from "./store-user-access-selector";

/**
 * 店舗にアクセスできるかどうかを確認した際のユーザー情報の型。
 */
export type StoreUserAccess = {
  id: string;
  email: string;
  store: StoreUserAccessResult;
  merchantMember: SessionUser["merchantMember"];
  merchantStoreMembers: SessionUser["merchantStoreMembers"];
};

/**
 * 店舗にアクセスできるかどうかを確認して返す。\
 * ログインしていない場合、もしくは、店舗担当者情報がない場合は null を返す。
 *
 * NOTE: 引数にオブジェクトは渡さない
 */
const getStoreUserAccessWithCache = cache(async (storeId: string) => {
  // ログインユーザーを取得
  const user = await getCurrentUser();

  // ログインしていない場合
  if (!user || !user.email) {
    return null;
  }

  let store: StoreUserAccessResult | undefined;

  // 加盟店管理者かどうか
  if (user.merchantMember) {
    store = await db
      .select(storeUserAccessSelector)
      .from(merchantStores)
      // innerJoin にすることで merchant と store に関連性がない場合は取得できないようになる
      .innerJoin(merchants, eq(merchants.id, merchantStores.merchantId))
      .where(
        and(
          eq(merchantStores.id, storeId),
          eq(merchants.id, user.merchantMember.merchant.id),

          // 加盟店のチェック（fetchSessionUser 時点で弾いてこのチェックはなくても良いようにしたい）
          eq(merchants.status, ActiveStatusEnum.ACTIVE),

          // 店舗のチェック（merchantStoreMember は存在しなくても問題ないためチェックしない）
          eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        ),
      )
      .limit(1)
      .get();
  }

  // この時点で店舗情報ができていないが店舗担当者の情報がある場合
  if (!store && user.merchantStoreMembers) {
    const merchantStore = user.merchantStoreMembers.find(
      (member) => member.merchantStore.id === storeId,
    );

    // 店舗IDと一致する店舗担当者が存在する場合
    if (merchantStore) {
      store = await db
        .select(storeUserAccessSelector)
        .from(merchantStores)
        // innerJoin にすることで merchant と store に関連性がない場合は取得できないようになる
        .innerJoin(merchants, eq(merchants.id, merchantStores.merchantId))
        .where(
          and(
            eq(merchantStores.id, storeId),

            // 店舗のチェックは不要（店舗と店舗担当者のステータスが ACTIVE ではない場合 fetchSessionUser 時点で取得されない）

            // 加盟店のチェック（merchantMember は存在しなくても問題ないためチェックしない））
            eq(merchants.status, ActiveStatusEnum.ACTIVE),
          ),
        )
        .limit(1)
        .get();
    }
  }

  if (!store) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    store,
    merchantMember: user.merchantMember,
    merchantStoreMembers: user.merchantStoreMembers,
  } satisfies StoreUserAccess;
});

/**
 * 店舗にアクセスできるかどうかを確認する際のオプション。
 */
export type StoreUserAccessOptions = {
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
export async function getStoreUserAccess(
  storeId: string,
  options: StoreUserAccessOptions = {},
) {
  const user = await getStoreUserAccessWithCache(storeId);

  if (!user) {
    return null;
  }

  if (options.checkPublished && !user.store.published) {
    return null;
  }

  return user;
}

/**
 * 店舗にアクセスできるかどうかを確認して返す。\
 * ログインしていない場合、もしくは、店舗担当者情報がない場合は ForbiddenError を返す。
 */
export async function checkStoreUserAccess(
  storeId: string,
  options: StoreUserAccessOptions = {},
) {
  const user = await getStoreUserAccess(storeId, options);

  if (!user) {
    forbidden();
  }

  return user;
}
