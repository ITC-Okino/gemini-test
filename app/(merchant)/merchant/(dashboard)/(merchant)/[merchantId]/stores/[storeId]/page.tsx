import GenerateMpmQrCodeButton from "@/app/_components/qrcode/generate-mpm-qr-code-button";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { Label } from "@/core/components/ui/label";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { Suspense } from "react";
import { getMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import DeleteMerchantStoreButton from "../_components/delete-merchant-store-button";
import MerchantStoreForm from "../_components/merchant-store-form";
import MerchantStoreLoginButton from "../_components/merchant-store-login-button";
import ToggleMerchantStorePublish from "../_components/toggle-merchant-store-publish";
import ToggleMerchantStoreStatusButton from "../_components/toggle-merchant-store-status-button";
import { checkMerchantStoreRelatedData } from "../_service/check-merchant-store-related-data";
import { getMerchantStore } from "../_service/get-merchant-store";

type Props = {
  params: Promise<{
    merchantId: string;
    storeId: string;
  }>;
};

/**
 * 店舗詳細画面
 *
 * [概要]
 * 店舗情報表示・更新画面
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  const data = await getMerchantStore({
    merchantId: params.merchantId,
    storeId: params.storeId,
  });

  // 有効な加盟店、または、その上位権限を持つユーザーのみが店舗情報を編集可能
  const canEditAccess = getMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "edit",
  });

  // 店舗削除ボタンを表示するかどうか
  const showDeleteButton =
    data.status === "INACTIVE" && canEditAccess
      ? !(
          await checkMerchantStoreRelatedData({
            merchantId: params.merchantId,
            storeId: params.storeId,
          })
        ).hasRelatedData
      : false;

  return (
    <DashboardShell>
      <DashboardHeader backToPrev={true} heading={data.name} />

      <div className="grid max-w-md grid-cols-1 gap-4 md:grid-cols-2">
        {/* 店舗ログインボタン */}
        {data.status === "ACTIVE" && <MerchantStoreLoginButton />}
        {/* QRコード生成ボタン */}
        {data.status === "ACTIVE" && (
          <Suspense fallback={null}>
            <GenerateMpmQrCodeButton
              label={`${data.name} 端末ID: ${data.terminalId}`}
              value={data.terminalId}
            />
          </Suspense>
        )}
      </div>

      {/* 店舗ステータスラベル */}
      {data.status === "INACTIVE" && (
        <Label variant="invalid">無効な店舗</Label>
      )}

      {/* 公開ステータストグル */}
      <ToggleMerchantStorePublish
        published={data.published}
        merchantId={params.merchantId}
        storeId={data.id}
        status={data.status}
        disabled={!canEditAccess}
      />

      {/* 店舗情報編集フォーム */}
      <MerchantStoreForm
        mode="edit"
        data={data}
        merchantId={params.merchantId}
        readOnly={!canEditAccess}
      />

      {/* 店舗ステータストグル */}
      <div className="flex gap-2">
        {/* 店舗削除ボタン */}
        {showDeleteButton && (
          <DeleteMerchantStoreButton store={data} disabled={!canEditAccess} />
        )}

        <ToggleMerchantStoreStatusButton
          id={params.storeId}
          merchantId={params.merchantId}
          status={data.status}
          disabled={!canEditAccess}
        />
      </div>
    </DashboardShell>
  );
}
