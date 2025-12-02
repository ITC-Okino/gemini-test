import { getAuth } from "@/core/lib/auth/provider";
import { DateTime } from "@/core/lib/date";
import { loginVerifiedTermSeconds } from "./constants";

/**
 * 直近のログインが現在時刻より30分以上前であるかどうかチェックする
 */
export async function isRecentlySignedIn() {
  const auth = await getAuth();
  if (!auth) return false;

  // 現在時刻から30分前の時刻を取得
  const minutesAgo = DateTime.now()
    .minus({ seconds: loginVerifiedTermSeconds })
    .toJSDate();

  // 直近にログインした時刻が30分前より前であれば true を返却する
  if (minutesAgo < auth.session.createdAt) {
    return true;
  }

  return false;
}
