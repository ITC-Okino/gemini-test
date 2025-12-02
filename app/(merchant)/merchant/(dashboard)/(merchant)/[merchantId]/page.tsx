import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { forbidden } from "next/navigation";
import DeleteMerchantButton from "../../_components/delete-merchant-button";
import MerchantForm from "../../_components/merchant-form";
import ToggleMerchantStatusButton from "../../_components/toggle-merchant-status-button";
import { checkActivePointReward } from "../../_service/check-active-point-reward";
import { checkMerchantRelatedData } from "../../_service/check-merchant-related-data";
import { getMerchant } from "../../_service/get-merchant";
import { getMerchantMutationAccess } from "../../_service/get-merchant-access";

type Props = {
  params: Promise<{
    merchantId: string;
  }>;
};

/**
 * [概要]
 * 加盟店情報
 *
 * [詳細]
 * 加盟店情報を表示、更新する。
 */
export default async function Page(props: Props) {
  const params = await props.params;

  // 加盟店の取得（+ 権限チェック）
  const [data, user] = await Promise.all([
    getMerchant({
      merchantId: params.merchantId,
    }),
    checkCurrentUser(),
  ]);

  if (!user) {
    forbidden();
  }
  // 加盟店編集権限
  const canEdit = getMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "edit",
  });
  // 加盟店ステータス変更権限
  const canToggleStatus = getMerchantMutationAccess({
    merchantId: params.merchantId,
    user,
    type: "toggleMerchantStatus",
  });

  // 加盟店削除ボタンの表示可否とポイント交換商品の紐付け状態を同時に取得
  const [showDeleteMerchantButton, isActivePointReward] = await Promise.all([
    // 削除ボタン表示条件のチェック
    (async () => {
      if (data.status !== "INACTIVE" || !canToggleStatus) {
        return false;
      }
      const { hasRelatedData } = await checkMerchantRelatedData({
        merchantId: params.merchantId,
      });
      return !hasRelatedData;
    })(),
    // ポイント交換商品の紐付け状態チェック
    (async () => {
      if (data.status !== "ACTIVE") {
        return false;
      }
      const { hasActivePointReward } = await checkActivePointReward({
        merchantId: params.merchantId,
      });
      return hasActivePointReward;
    })(),
  ]);

  return (
    <DashboardShell>
      <DashboardHeader heading={"加盟店情報"} />
      {/* 加盟店更新フォーム */}
      <MerchantForm mode="edit" data={data} readOnly={!canEdit} />

      <div className="flex gap-2">
        {/* 加盟店削除ボタン */}
        {showDeleteMerchantButton && (
          <DeleteMerchantButton
            merchant={data}
            disabled={!showDeleteMerchantButton}
          />
        )}

        {/* 加盟店ステータス変更ボタン。自治体管理者のみ表示 */}
        {data.status && (
          <ToggleMerchantStatusButton
            id={data.id}
            merchantId={data.id}
            status={data.status}
            name={data.name}
            disabled={!canToggleStatus}
            isActivePointReward={isActivePointReward}
          />
        )}
      </div>
    </DashboardShell>
  );
}
