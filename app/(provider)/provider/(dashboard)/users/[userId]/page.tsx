// Change the dynamic behavior of a layout or page to fully static or fully dynamic.

import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import UserAccountForm from "../../_components/user-account-form";
import { getUserAccount } from "../../_service/get-user-account";
import CardInfoDisplayButton from "./_components/card-info-display-button";
import UserAccountActiveChangeButton from "./_components/user-account-active-change-button";
import UserTab from "./_components/user-tab";

type Props = {
  params: Promise<{
    userId: string;
  }>;
};

/**
 * [概要]
 * 自治体の利用者の詳細ページ
 */
export default async function UserAccountDetailPage(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  const userAccount = await getUserAccount({
    userAccountId: params.userId,
  });

  // 自治体管理者チェック
  const hasProviderAdmin = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev={true}
        heading={`ユーザー管理／${userAccount.name}`}
      />
      {/* 操作タブ切り替え */}
      <UserTab tab="detail" userId={params.userId} />
      {/* 利用者詳細ビュー */}
      <UserAccountForm mode={"display"} data={userAccount} />

      {/* カードID・PINを表示ボタン */}
      <CardInfoDisplayButton userAccountId={userAccount.id} />

      {/* ステータス変更ボタン */}
      {userAccount && hasProviderAdmin && (
        <UserAccountActiveChangeButton
          // 自分自身は更新できない
          disabled={user.id === userAccount.user.id}
          userAccountId={userAccount.id}
          name={userAccount.name}
          status={userAccount.status}
        />
      )}
    </DashboardShell>
  );
}
