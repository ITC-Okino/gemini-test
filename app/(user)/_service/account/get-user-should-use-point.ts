import { PointUsagePreferenceEnum } from "@/db";
import { getUserWithAccount } from "../provider/get-user-with-account";

/**
 * 利用者がポイントを使用するかどうかを取得する
 */
export async function getUserShouldUsePoint() {
  const user = await getUserWithAccount();
  const defaultShouldUsePoint = true;

  // ユーザーが存在しない場合はデフォルト値を返す
  if (!user || !user.userAccount) {
    return defaultShouldUsePoint;
  }

  // ユーザーが存在する場合はユーザーの設定を返す
  const preference = user.userAccount.pointUsagePreference;
  switch (preference) {
    case PointUsagePreferenceEnum.USE:
      return true;

    case PointUsagePreferenceEnum.SAVE:
      return false;

    default:
      return defaultShouldUsePoint;
  }
}
