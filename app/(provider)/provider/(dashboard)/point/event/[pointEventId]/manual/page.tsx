import { getPointEvent } from "@/app/_service/point/get-point-event";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { notFound } from "next/navigation";
import ManualPointUserList from "./_components/manual-point-user-list";
import { listManualPointUsers } from "./_service/list-manual-point-users";

type Props = {
  searchParams: Promise<{
    search?: string;
  }>;
  params: Promise<{
    pointEventId: string;
  }>;
};

/**
 * [概要]
 * 自治体に所属しているメンバーの一覧を取得するページ
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const params = await props.params;

  const user = await checkCurrentUser();

  // アクセス権限チェック（スーパーユーザー or 自治体の管理者）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  const pointEvent = await getPointEvent({
    pointEventId: params.pointEventId,
  });
  if (!pointEvent) {
    notFound();
  }

  // 付与対象のユーザー検索結果
  const users = await listManualPointUsers({
    filter: {
      search: searchParams.search,
    },
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev
        heading={`${pointEvent.name}/手動ポイント付与`}
      />

      <div>
        <p>ポイントを付与するユーザーを選択してポイントを登録します。</p>
        <p>
          付与するユーザーは、ユーザーID・氏名・電話番号・メールアドレスで検索できます。
        </p>
      </div>

      {/** 一覧表示 */}
      <ManualPointUserList data={users} hasSearched={!!searchParams.search} />
    </DashboardShell>
  );
}
