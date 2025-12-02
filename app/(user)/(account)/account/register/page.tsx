import { RegistrationHeader } from "@/app/(user)/_components/registration-header";
import { getUserWithAccount } from "@/app/(user)/_service/provider/get-user-with-account";
import { DashboardShell } from "@/core/components/shell";
import {
  type OdakyuOneUserInfo,
  fetchOAuthOdakyuOneUserinfo,
} from "@/core/lib/auth/plugins/generic-oauth";
import { GenderEnum } from "@/db";
import { redirect } from "next/navigation";
import UserAccountForm from "../_components/user-account-form";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{
    /** 処理完了後にリダイレクトするパス */
    from?: string;
  }>;
};

/**
 * [概要]
 * 利用者の新規登録ページ
 */
export default async function NewUserAccountPage(props: Props) {
  const searchParams = await props.searchParams;

  // ユーザー情報の取得
  const user = await getUserWithAccount();

  // 未ログイン、もしくは、新規登録済みの場合は /select にリダイレクト
  if (!user || user.userAccount) {
    const params = new URLSearchParams(searchParams).toString();
    return redirect(`/select${params ? `?${params}` : ""}`);
  }

  // 小田急ONEのユーザー情報を取得
  const userinfo = await fetchOAuthOdakyuOneUserinfo(user.id).catch(() => null);
  const defaultUserinfo = convertOdakyuOneUserInfoToDefaultValues(userinfo);

  return (
    <DashboardShell className="gap-4">
      {/* ヘッダー */}
      <RegistrationHeader title="新規会員登録" />

      <div className="flex flex-col gap-8 px-4">
        {/* 説明 */}
        <div className="px-1 text-p">
          必要情報をご入力の上、「登録」ボタンを押してください。
        </div>

        {/* フォーム */}
        <UserAccountForm mode="create" defaultUserinfo={defaultUserinfo} />
      </div>
    </DashboardShell>
  );
}

/**
 * 小田急ONEのユーザー情報からフォームのデフォルト値に変換する
 */
function convertOdakyuOneUserInfoToDefaultValues(
  userinfo: OdakyuOneUserInfo | null,
) {
  if (!userinfo) {
    return {};
  }

  const odakyuUser = userinfo["https://one-odakyu.com/users"];
  if (!odakyuUser) {
    return {
      name: userinfo.name || undefined,
    };
  }

  return {
    // 氏名（姓 + 名）
    name:
      odakyuUser.last_name && odakyuUser.first_name
        ? `${odakyuUser.last_name} ${odakyuUser.first_name}`
        : odakyuUser.last_name || odakyuUser.first_name || undefined,

    // ふりがな（姓 + 名）
    kana:
      odakyuUser.hira_last_name && odakyuUser.hira_first_name
        ? `${odakyuUser.hira_last_name} ${odakyuUser.hira_first_name}`
        : odakyuUser.hira_last_name || odakyuUser.hira_first_name || undefined,

    // 電話番号（ハイフンなし）
    tel:
      odakyuUser.phone1_1 && odakyuUser.phone1_2 && odakyuUser.phone1_3
        ? `${odakyuUser.phone1_1}${odakyuUser.phone1_2}${odakyuUser.phone1_3}`
        : undefined,

    // 生年月日
    dateOfBirth:
      odakyuUser.birth_year && odakyuUser.birth_month && odakyuUser.birth_day
        ? {
            year: odakyuUser.birth_year,
            month: odakyuUser.birth_month,
            day: odakyuUser.birth_day,
          }
        : undefined,

    // 性別（"00" = 男性, "01" = 女性, "02" = その他, "03" = 未回答）
    gender:
      odakyuUser.gender_typ === "00"
        ? GenderEnum.MAN
        : odakyuUser.gender_typ === "01"
          ? GenderEnum.WOMAN
          : odakyuUser.gender_typ === "02"
            ? GenderEnum.OTHER
            : odakyuUser.gender_typ === "03"
              ? GenderEnum.UNSPECIFIED
              : undefined,

    // 住所
    address: {
      zip:
        odakyuUser.zipcode1 && odakyuUser.zipcode2
          ? `${odakyuUser.zipcode1}${odakyuUser.zipcode2}`
          : undefined,
      prefecture: odakyuUser.pref || undefined,
      city: odakyuUser.city || undefined,
      address1:
        odakyuUser.town || odakyuUser.building
          ? [odakyuUser.town, odakyuUser.building].filter(Boolean).join("")
          : undefined,
    },
  };
}
