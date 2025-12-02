import { ActiveStatusEnum } from "@/db";
import type { CheckAccessProps } from "./check-user-access";

/**
 * ユーザーが店舗へアクセスできるかをチェックする。
 */
export function getMerchantStoreMemberAccessError({
  user,
  merchantStoreId,
}: CheckAccessProps<"merchant-store">) {
  const merchantStoreMember = user.merchantStoreMembers;

  // 加盟店へのアクセス権限があるかをチェック
  const canAccess = merchantStoreMember?.find(
    (merchantStoreMember) =>
      merchantStoreMember.merchantStore.id === merchantStoreId &&
      merchantStoreMember.status === ActiveStatusEnum.ACTIVE,
  );

  if (canAccess) {
    return null;
  }

  return "店舗担当者のみアクセス可能です。";
}

/**
 * ユーザーが店舗へアクセスできるかをチェックする。
 */
export function canMerchantStoreMemberAccess(
  props: CheckAccessProps<"merchant-store">,
) {
  return !getMerchantStoreMemberAccessError(props);
}
