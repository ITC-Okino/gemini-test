import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import MiniAppForm from "../_components/mini-app-form";
import { getMiniApp } from "../_service/get-mini-app";
import MiniAppStatusChangeButton from "./_components/mini-app-status-change-button";

type Props = {
  params: Promise<{
    miniAppId: string;
  }>;
};

/**
 * [概要]
 * ミニアプリの詳細・編集ページ。
 */
export default async function Page(props: Props) {
  const { miniAppId } = await props.params;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザーのみ）
  checkUserAccess("super", {
    user,
  });

  const miniApp = await getMiniApp({
    miniAppId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={miniApp.name} />

      {/* ミニアプリの詳細・編集フォーム */}
      <MiniAppForm mode="display" data={miniApp} />

      {/* 有効・無効きりかえボタン */}
      <MiniAppStatusChangeButton
        miniAppId={miniApp.id}
        disabled={miniApp.disabled}
        name={miniApp.name ?? ""}
      />
    </DashboardShell>
  );
}
