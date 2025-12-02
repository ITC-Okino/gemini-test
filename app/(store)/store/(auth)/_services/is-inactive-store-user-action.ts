"use server";

import {
  ActiveStatusEnum,
  db,
  merchantMembers,
  merchantStoreMembers,
  merchantStores,
  merchants,
  users,
} from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * ユーザーに紐づくすべての店舗担当者、または、すべての店舗が非アクティブな場合は true を返す。\
 * （どれか１つでもアクセスできる店舗がある場合は false を返す。）
 */
export async function isInactiveStoreMemberStatusAction(email: string) {
  const user = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1)
    .get();

  // ユーザーが存在しない場合は false を返す
  if (!user) return false;

  // ユーザーに紐づく有効な加盟店メンバーを取得
  const merchantMember = await db
    .select({ id: merchantMembers.id })
    .from(merchantMembers)
    // innerJoin にすることで merchant と store に関連性がない場合は取得できないようになる
    .innerJoin(merchants, eq(merchants.id, merchantMembers.merchantId))
    .innerJoin(merchantStores, eq(merchantStores.merchantId, merchants.id))
    .where(
      and(
        eq(merchantMembers.userId, user.id),

        // 加盟店メンバーのチェック
        eq(merchantMembers.status, ActiveStatusEnum.ACTIVE),

        // 加盟店のチェック（大元の加盟店もアクティブである必要がある）
        eq(merchants.status, ActiveStatusEnum.ACTIVE),

        // 店舗のチェック
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),

        // 店舗メンバーのチェックは merchantMember は行わなくても問題ない
      ),
    )
    .limit(1)
    .get();

  // ユーザーに紐づく有効な加盟店が存在した場合は false を返す
  if (merchantMember) {
    return false;
  }

  // ユーザーに紐づく有効な店舗を取得する
  const merchantStoreMember = await db
    .select({ id: merchantStoreMembers.id })
    .from(merchantStoreMembers)
    // innerJoin にすることで merchant と store に関連性がない場合は取得できないようになる
    .innerJoin(
      merchantStores,
      eq(merchantStores.id, merchantStoreMembers.merchantStoreId),
    )
    .innerJoin(merchants, eq(merchants.id, merchantStores.merchantId))
    .where(
      and(
        eq(merchantStoreMembers.userId, user.id),

        // 店舗メンバーのチェック
        eq(merchantStoreMembers.status, ActiveStatusEnum.ACTIVE),

        // 店舗のチェック
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),

        // 加盟店のチェック（大元の加盟店もアクティブである必要がある）
        eq(merchants.status, ActiveStatusEnum.ACTIVE),

        // 加盟店メンバーのチェックは merchantStoreMember は行わなくても問題ない
      ),
    )
    .limit(1)
    .get();

  // ユーザーに紐づく有効な店舗が存在した場合は false を返す
  if (merchantStoreMember) {
    return false;
  }

  // どれもアクティブでない場合は true を返す
  return true;
}
