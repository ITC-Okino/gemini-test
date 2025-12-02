import getMerchantOptions from "@/app/_service/merchant/get-merchant-options";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { ActiveStatusEnum } from "@/db";
import { notFound } from "next/navigation";
import PointRewardForm from "../_components/point-reward-form";
import PointRewardPublishButton from "../_components/point-reward-publish-button";
import PointRewardTab from "../_components/point-reward-tab";
import { getPointReward } from "../_service/get-point-reward";
import PointRewardApplicationButton from "./_components/point-reward-application-button";

type Props = {
  params: Promise<{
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

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ユーザーの編集権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  const canEditAccess = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // 加盟店の一覧とポイント交換商品の詳細を並列で取得
  const [merchantOptions, pointReward] = await Promise.all([
    getMerchantOptions({
      filter: {
        status: undefined,
      },
    }),
    getPointReward(params.pointRewardId).catch(() => {
      notFound();
    }),
  ]);

  // 承認前かどうか
  const isBeforeApproval =
    pointReward.applicationStatus !== "APPROVED" &&
    pointReward.createdByMerchantId;

  // 加盟店が登録したポイント交換商品かどうか
  const isMerchantPointReward = pointReward.createdByMerchantId !== null;

  return (
    <DashboardShell>
      <DashboardHeader heading={pointReward.name} backToPrev />

      {/* 表示の切り替えタブ */}
      {!isBeforeApproval ? (
        <PointRewardTab
          pointRewardId={params.pointRewardId}
          tab="detail"
          pointRewardCategory={pointReward.category}
        />
      ) : null}

      {/* 公開状態の切り替えボタン（承認前は非表示） */}
      {!isBeforeApproval ? (
        <PointRewardPublishButton
          published={pointReward.status === ActiveStatusEnum.ACTIVE}
          id={params.pointRewardId}
          readonly={
            !canEditAccess || // 編集権限がない
            (pointReward.merchant &&
              pointReward.merchant.status !== ActiveStatusEnum.ACTIVE) || // 対象加盟店が有効ではない
            isMerchantPointReward // 加盟店が登録したポイント交換商品
          }
        />
      ) : null}

      {/* 申請承認ボタン */}
      {isBeforeApproval &&
      pointReward.createdByMerchantId &&
      pointReward.merchant?.name ? (
        <PointRewardApplicationButton
          pointRewardId={params.pointRewardId}
          pointRewardApplicationStatus={pointReward.applicationStatus}
          merchantId={pointReward.createdByMerchantId}
          merchantName={pointReward.merchant.name}
          rejectionReason={pointReward.rejectionReason}
          readonly={!canEditAccess}
        />
      ) : null}

      {/* 交換商品登録加盟店 */}
      {isMerchantPointReward && pointReward.merchant?.name ? (
        <div className="font-semibold">
          交換商品登録加盟店：{pointReward.merchant.name}
        </div>
      ) : null}

      {/* ポイント交換商品フォーム */}
      <PointRewardForm
        mode="display"
        data={pointReward}
        readOnly={!canEditAccess || isMerchantPointReward}
        merchantOptions={merchantOptions}
      />
    </DashboardShell>
  );
}
