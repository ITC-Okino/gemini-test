import { ActiveStatusEnum } from "@/db";
import type { CheckUserAccessProps } from "./check-user-access";

/**
 * ユーザーが加盟店へアクセスできるかをチェックする。
 */
export function getMerchantMemberAccessError({
  user,
  merchantId,
}: CheckUserAccessProps<"merchant">) {
  // 加盟店へのアクセス権限があるかをチェック
  const canAccess =
    user.merchantMember?.merchant.id === merchantId &&
    user.merchantMember.status === ActiveStatusEnum.ACTIVE;

  if (canAccess) {
    return null;
  }

  return "加盟店管理者のみアクセス可能です。";
}

/**
 * ユーザーが加盟店へアクセスできるかをチェックする。
 */
export function canMerchantMemberAccess(
  props: CheckUserAccessProps<"merchant">,
) {
  return !getMerchantMemberAccessError(props);
}
