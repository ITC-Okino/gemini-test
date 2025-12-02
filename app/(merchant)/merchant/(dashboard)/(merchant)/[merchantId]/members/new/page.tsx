import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import MerchantMemberForm from "../_components/merchant-member-form";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
};

/**
 * [概要]
 * 加盟店管理者新規作成
 *
 * [詳細]
 * - 加盟店管理者を新規作成する。
 *
 * [補足]
 * -
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  // アクセス権のチェック
  checkMerchantMutationAccess({
    type: "create",
    user,
    merchantId: params.merchantId,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"メンバー登録"} />
      {/* メンバー追加フォーム */}
      <MerchantMemberForm
        mode="create"
        merchantId={params.merchantId}
        creatorName={user.providerMember?.name || user.merchantMember?.name}
      />
    </DashboardShell>
  );
}
