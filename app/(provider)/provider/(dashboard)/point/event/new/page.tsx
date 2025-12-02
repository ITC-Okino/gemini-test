import { listPointCategories } from "@/app/_service/point/list-point-categories";
import { listProviderDivisions } from "@/app/_service/point/list-provider-divisions";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import PointEventForm from "../_components/point-event-form";

/**
 * [概要]
 * ポイントイベント新規登録
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者のみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  // ポイント種別の一覧を取得
  const pointCategories = await listPointCategories();

  // 部門の一覧を取得
  const providerDivisions = await listProviderDivisions();

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"ポイントイベント新規登録"} />
      {/* ポイントイベント登録・更新フォーム */}
      <PointEventForm
        pointCategories={pointCategories}
        providerDivisionOptions={providerDivisions}
      />
    </DashboardShell>
  );
}
