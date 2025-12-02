import { convertBooleanToYesNoUnset } from "@/core/lib/utils/boolean";
import { db, userPersonalizations } from "@/db";
import { checkUserWithAccount } from "../provider/check-user-with-account.ts";

/**
 * 利用者のパーソナライズ情報を取得する（取得できなかった場合は作成する）
 */
export async function getUserPersonalization() {
  // ログインしている利用者を取得
  const user = await checkUserWithAccount();

  // 利用者のパーソナライズ情報を取得
  const [userPersonalization] = await db.query.userPersonalizations.findMany({
    where: (userPersonalizations, { eq }) =>
      eq(userPersonalizations.userAccountId, user.userAccount.id),
    columns: {
      id: true,
      providerArea: true,
      married: true,
      hasChildren: true,
      interestedGenres: true,
    },
    with: {
      userChildren: {
        columns: {
          id: true,
          dateOfBirth: true,
          gender: true,
        },
      },
    },
  });

  if (!userPersonalization) {
    // パーソナライズ情報が存在しない場合は新規作成
    const [newUserPersonalization] = await db
      .insert(userPersonalizations)
      .values({
        userAccountId: user.userAccount.id,
        providerArea: null,
        married: null,
        hasChildren: null,
        interestedGenres: null,
      })
      .returning({
        id: userPersonalizations.id,
        providerArea: userPersonalizations.providerArea,
        married: userPersonalizations.married,
        hasChildren: userPersonalizations.hasChildren,
        interestedGenres: userPersonalizations.interestedGenres,
      });

    return {
      ...newUserPersonalization,
      userChildren: [],
      interestedGenres: [],
      hasChildren: convertBooleanToYesNoUnset(
        newUserPersonalization.hasChildren,
      ),
      married: convertBooleanToYesNoUnset(newUserPersonalization.married),
    };
  }

  return {
    ...userPersonalization,
    // 興味のあるジャンル（カンマ区切り文字列）を配列に変換
    interestedGenres: userPersonalization.interestedGenres
      ? userPersonalization.interestedGenres.split(",")
      : [],
    hasChildren: convertBooleanToYesNoUnset(userPersonalization.hasChildren),
    married: convertBooleanToYesNoUnset(userPersonalization.married),
  };
}

// 利用者のパーソナライズ情報を取得する
export type GetUserPersonalizationReturnType = Awaited<
  ReturnType<typeof getUserPersonalization>
>;
