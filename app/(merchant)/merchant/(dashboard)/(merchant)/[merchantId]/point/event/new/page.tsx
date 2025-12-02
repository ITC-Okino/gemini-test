import { checkMerchantMutationAccess } from "@/app/(merchant)/merchant/(dashboard)/_service/get-merchant-access";
import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import { listPointCategories } from "@/app/_service/point/list-point-categories";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { forbidden } from "next/navigation";
import PointEventForm from "../_components/point-event-form";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
};

/**
 * [概要]
 * ポイントイベント新規登録
 */
export default async function Page(props: Props) {
  const { merchantId } = await props.params;

  const user = await checkCurrentUser();

  // 権限チェック
  checkMerchantMutationAccess({
    merchantId: merchantId,
    user,
    type: "create",
  });
  if (user.providerMember) {
    forbidden();
  }

  // ポイント種別の一覧を取得
  const pointCategories = await listPointCategories();

  // 加盟店の店舗一覧を取得
  const storesOptions = await getMerchantStoreOptions(merchantId);

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={"ポイントイベント新規登録"} />
      {/* ポイントイベント登録・更新フォーム */}
      <PointEventForm
        merchantId={merchantId}
        pointCategories={pointCategories}
        storeOptions={storesOptions}
      />
    </DashboardShell>
  );
}
