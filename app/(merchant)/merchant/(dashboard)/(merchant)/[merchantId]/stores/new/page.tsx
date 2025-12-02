import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import MerchantStoreForm from "../_components/merchant-store-form";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
};

/**
 * [概要]
 * 店舗新規登録画面
 */
export default async function Page(props: Props) {
  const params = await props.params;

  const user = await checkCurrentUser();
  checkMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "create",
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"店舗新規登録"} />
      <MerchantStoreForm
        mode="create"
        merchantId={params.merchantId}
        creatorName={user.providerMember?.name || user.merchantMember?.name}
      />
    </DashboardShell>
  );
}
