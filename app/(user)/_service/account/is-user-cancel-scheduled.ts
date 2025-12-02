import { getCurrentUser } from "@/core/lib/auth/user/current";

/**
 * [概要]
 * ユーザーが退会予定かどうかを判定する
 *
 * @returns ユーザーが退会予定の場合は true
 */
export async function isUserCancelScheduled() {
  const user = await getCurrentUser();
  return !!user?.userAccount?.cancelScheduledDate;
}
