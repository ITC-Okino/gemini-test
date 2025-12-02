import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { ActiveStatusEnum } from "@/db";
import PointRewardApplicationButton from "../_components/point-reward-application-button";
import PointRewardForm from "../_components/point-reward-form";
import PointRewardPublishButton from "../_components/point-reward-publish-button";
import PointRewardTab from "../_components/point-reward-tab";
import { getPointReward } from "../_service/get-point-reward";

type Props = {
  params: Promise<{
    merchantId: string;
    pointRewardId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換商品詳細ページ
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（加盟店の管理者 または 上位権限のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId: params.merchantId,
    user,
  });

  // ポイント交換商品の詳細、店舗一覧を取得
  const [pointReward, merchantStoreOptions] = await Promise.all([
    getPointReward(params.pointRewardId, params.merchantId),
    getMerchantStoreOptions(params.merchantId),
  ]);

  // 申請ステータスが「承認待ち」または「却下」の場合は、編集可能
  const canEditApplicationStatus =
    pointReward.applicationStatus === "DRAFT" ||
    pointReward.applicationStatus === "REJECTED";

  // 自治体メンバー以外は編集可能
  const canEditRole = !user.providerMember;

  // 公開トグルボタンの編集権限
  const canEditPublishStatus = user.providerMember?.role !== "MEMBER";

  return (
    <DashboardShell>
      <DashboardHeader heading={pointReward.name} backToPrev />

      {/* 表示の切り替えタブ（自治体作成または加盟店作成で承認済みの場合表示） */}
      {!pointReward.createdByMerchantId ||
      pointReward.applicationStatus === "APPROVED" ? (
        <PointRewardTab
          pointRewardId={params.pointRewardId}
          tab="detail"
          pointRewardCategory={pointReward.category}
          merchantId={params.merchantId}
        />
      ) : null}

      {/* 公開ボタン（加盟店作成で承認済みの場合表示） */}
      {pointReward.applicationStatus === "APPROVED" ? (
        <PointRewardPublishButton
          id={params.pointRewardId}
          merchantId={params.merchantId}
          published={pointReward.status === ActiveStatusEnum.ACTIVE}
          readonly={!canEditPublishStatus}
        />
      ) : null}

      {/* 申請ボタン */}
      {canEditRole ? (
        <PointRewardApplicationButton
          merchantId={params.merchantId}
          id={params.pointRewardId}
          requestStatus={pointReward.applicationStatus}
          rejectionReason={pointReward.rejectionReason}
        />
      ) : null}

      {/* ポイント交換商品フォーム */}
      <PointRewardForm
        mode="display"
        data={pointReward}
        readOnly={!canEditApplicationStatus || !canEditRole}
        merchantId={params.merchantId}
        merchantStoreOptions={merchantStoreOptions}
      />
    </DashboardShell>
  );
}
