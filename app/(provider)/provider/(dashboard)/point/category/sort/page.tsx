import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import PointCategorySort from "../_components/point-category-usage-sort";
import { listPointCategories } from "../_service/list-point-categories";

/**
 * [概要]
 * ポイント種別をソートして保存する
 */
export default async function PointCategorySortPage() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者のみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  // ポイント種別の取得
  const pointCategoryList = await listPointCategories();

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"ポイント種別"} />
      {/* 表ソート用のコンポーネント */}
      <PointCategorySort data={pointCategoryList} />
    </DashboardShell>
  );
}
