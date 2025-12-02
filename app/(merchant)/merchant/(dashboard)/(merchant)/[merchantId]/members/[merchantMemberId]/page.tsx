import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { Label } from "@/core/components/ui/label";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { getMerchant } from "../../../../_service/get-merchant";
import { getMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import MerchantMemberForm from "../_components/merchant-member-form";
import { getMerchantMember } from "../_service/get-merchant-member";
import MerchantMemberActiveChangeButton from "./_components/merchant-member-active-change-button";

type Props = {
  params: Promise<{
    merchantId: string;
    merchantMemberId: string;
  }>;
};

/**
 * [概要]
 * 加盟店管理者表示・更新
 *
 * [詳細]
 * - 加盟店管理者を表示・更新する。
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const { merchantId, merchantMemberId } = params;

  const user = await checkCurrentUser();

  // 加盟店情報の取得（+ 権限チェック）
  const [merchant, merchantMember] = await Promise.all([
    getMerchant({
      merchantId,
    }),
    getMerchantMember({
      merchantId,
      merchantMemberId,
    }),
  ]);

  const canEdit = getMerchantMutationAccess({
    merchantId,
    user,
    type: "edit",
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev={true}
        heading={`${merchant.name}／${merchantMember.name}`}
      />

      {merchantMember.status === "INACTIVE" && (
        <Label variant="invalid">無効アカウント</Label>
      )}

      {/* 加盟店メンバー表示・更新フォーム */}
      <MerchantMemberForm
        mode="edit"
        merchantId={merchantId}
        data={{
          id: merchantMember.id,
          name: merchantMember.name,
          nameKana: merchantMember.nameKana,
          user: {
            email: merchantMember.user.email,
          },
        }}
        isSelf={merchantMember.user.id === user.id}
        readonly={!canEdit}
      />

      {/* 加盟店ユーザーのアクティブ状態変更ボタン */}
      {merchantMember.user.id !== user.id && canEdit && (
        <MerchantMemberActiveChangeButton
          merchantId={merchantId}
          merchantMemberId={merchantMember.id}
          merchantMemberName={merchantMember.name}
          status={merchantMember.status}
        />
      )}
    </DashboardShell>
  );
}
