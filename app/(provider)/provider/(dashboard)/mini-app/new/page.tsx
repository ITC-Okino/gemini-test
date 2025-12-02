import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import MiniAppForm from "../_components/mini-app-form";

/**
 * [概要]
 * ミニアプリ登録ページ。
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザーのみ）
  checkUserAccess("super", {
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"ミニアプリ登録"} />
      {/* ミニアプリ登録フォーム */}
      <MiniAppForm mode="create" />
    </DashboardShell>
  );
}
