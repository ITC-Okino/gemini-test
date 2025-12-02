import { siteConfig } from "@/app/_config/site-config";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ProviderForm from "./_components/provider-form";

/**
 * [概要]
 * 自治体表示・更新ページ
 */
export default async function Page() {
  const user = await checkCurrentUser();
  // 自治体担当者とその上位権限のユーザーのみアクセス可能
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader heading={siteConfig.provider.name} />
      {/* 自治体更新フォーム */}
      <ProviderForm />
    </DashboardShell>
  );
}
