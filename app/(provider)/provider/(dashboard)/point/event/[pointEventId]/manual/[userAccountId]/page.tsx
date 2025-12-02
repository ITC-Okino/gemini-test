import UserAccountForm from "@/app/(provider)/provider/(dashboard)/_components/user-account-form";
import { getUserAccount } from "@/app/(provider)/provider/(dashboard)/_service/get-user-account";
import { getPointEvent } from "@/app/_service/point/get-point-event";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { notFound } from "next/navigation";
import ManualPointGrantButton from "./_components/manual-point-grant-button";

type Props = {
  params: Promise<{
    pointEventId: string;
    userAccountId: string;
  }>;
};

/**
 * [概要]
 * 対象ユーザーへのポイント付与画面
 */
export default async function Page(props: Props) {
  const { pointEventId, userAccountId } = await props.params;

  const user = await checkCurrentUser();

  // アクセス権限チェック（スーパーユーザー or 自治体の管理者）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  const pointEvent = await getPointEvent({
    pointEventId,
  });
  if (!pointEvent) {
    notFound();
  }

  const userAccount = await getUserAccount({
    userAccountId,
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backTo={`/provider/point/event/${pointEventId}/manual`}
        heading={`${pointEvent.name}/手動ポイント付与`}
      />

      <p>このユーザーに{pointEvent.rewardPoint}ポイントを付与します。</p>

      <div>
        <ManualPointGrantButton
          pointEventId={pointEventId}
          userAccountId={userAccountId}
        />
      </div>

      {/** 一覧表示 */}
      <UserAccountForm mode="display" data={userAccount} />
    </DashboardShell>
  );
}
