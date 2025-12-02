import { siteConfig } from "@/app/_config/site-config";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isSuperUser } from "@/core/lib/role/utils";
import ProviderMemberForm from "../_components/provider-member-form";
import { getProviderMember } from "../_service/get-provider-member";
import ProviderMemberActiveChangeButton from "./_components/provider-member-active-change-button";

type Props = {
  params: Promise<{
    providerMemberId: string;
  }>;
};

/**
 * [概要]
 * 自治体メンバーの編集ページ
 */
export default async function EditProviderMemberPage(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  const providerMember = await getProviderMember({
    providerMemberId: params.providerMemberId,
  });

  const isMyPage = user.id === providerMember.user.id;
  const isProviderAdminOrHigher = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev={true}
        heading={`${siteConfig.provider.name}／${providerMember.name}`}
      />

      {/* 自治体メンバー編集フォーム */}
      <ProviderMemberForm
        mode="edit"
        data={providerMember}
        self={isMyPage}
        readOnly={!isMyPage && !isProviderAdminOrHigher}
        isSuperUser={isSuperUser(user)}
        creatorName={user.providerMember?.name}
      />

      {/* 有効・無効きりかえボタン */}
      {isProviderAdminOrHigher && (
        <ProviderMemberActiveChangeButton
          // 自分自身は更新できない
          disabled={isMyPage}
          providerId={siteConfig.provider.id}
          providerMemberId={providerMember.id}
          status={providerMember.status}
          name={providerMember.name ?? ""}
        />
      )}
    </DashboardShell>
  );
}
