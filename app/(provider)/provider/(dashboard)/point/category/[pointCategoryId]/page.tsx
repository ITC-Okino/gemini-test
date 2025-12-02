import ErrorAlert from "@/core/components/error-alert";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import PointCategoryForm from "../_components/point-category-form";
import { getPointCategory } from "../_service/get-point-category";

type Props = {
  params: Promise<{
    pointCategoryId: string;
  }>;
};

/**
 * [概要]
 * ポイント種別詳細ページ
 */
export default async function PointCategoryDetailPage(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ユーザーの編集権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  const canMutate = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // ポイント種別を取得
  const pointCategory = await getPointCategory({
    pointCategoryId: params.pointCategoryId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={pointCategory.name} />
      {pointCategory.fixed ? (
        <ErrorAlert
          title="このポイント種別は編集できません"
          description={`「${pointCategory.name}」は固定の項目のため、変更できません`}
          variant="default"
        />
      ) : null}

      {/* ポイント種別詳細フォーム */}
      <PointCategoryForm
        mode="display"
        data={pointCategory}
        readonly={!canMutate}
      />
    </DashboardShell>
  );
}
