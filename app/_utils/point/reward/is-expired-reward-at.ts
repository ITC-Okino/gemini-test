import { DateTime } from "@/core/lib/date";

/**
 * [概要]
 * ポイント特典の期限が切れているかどうかを判定する
 *
 * [注意]
 * - true：ポイント特典の期限が切れている
 * - false：ポイント特典の期限が切れていない
 */
export function isExpiredRewardAt(endAt: Date | null | undefined) {
  return endAt ? DateTime.fromJSDate(endAt) < DateTime.now() : false;
}
