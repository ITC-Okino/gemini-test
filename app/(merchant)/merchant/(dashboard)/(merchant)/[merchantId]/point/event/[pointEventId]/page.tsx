import DeletePointEventButton from "@/app/_components/point/event/delete-point-event-button";
import GenerateMpmQrCodeButton from "@/app/_components/qrcode/generate-mpm-qr-code-button";
import { getMerchantStoreOptions } from "@/app/_service/merchant/get-merchant-store-options";
import { checkPointEventRelatedData } from "@/app/_service/point/event/pointEventId/check-point-event-related-data";
import { getPointEvent } from "@/app/_service/point/get-point-event";
import { listPointCategories } from "@/app/_service/point/list-point-categories";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { AlertCircle } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PointEventApplicationButton from "../_components/point-event-application-button";
import PointEventForm from "../_components/point-event-form";
import PointEventTab from "./_components/point-event-tab";

type Props = {
  params: Promise<{
    merchantId: string;
    pointEventId: string;
  }>;
};

/**
 * [概要]
 * ポイントイベント詳細ページ
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック(加盟店管理者または上位権限のユーザーのみ)
  checkUserAccess("merchant", {
    role: "ADMIN",
    merchantId: params.merchantId,
    user,
  });

  // ポイントイベントの編集権限チェック（スーパーユーザー or 加盟店管理者のみ）
  const canEditRole = !user.providerMember;

  // ポイントイベントの取得
  const pointEvent = await getPointEvent({
    pointEventId: params.pointEventId,
    includeMerchantStoreIds: true,
  });
  if (!pointEvent) {
    return notFound();
  }

  const [showDeleteButton, pointCategories] = await Promise.all([
    // 関連データの存在チェック
    canEditRole
      ? checkPointEventRelatedData({
          pointEventId: params.pointEventId,
          merchantId: params.merchantId,
        }).then(({ hasRelatedData }) => !hasRelatedData)
      : false,

    // ポイント種別一覧の取得
    listPointCategories(),
  ]);

  // ポイントイベントのURL
  const pointEventUrl = `${process.env.NEXT_PUBLIC_APP_URL}/payment/point/event/${params.pointEventId}`;

  // 開催終了しているかどうか
  const isExpired =
    DateTime.fromJSDate(pointEvent.validPeriod.validTo) < DateTime.now();

  // 加盟店の店舗一覧を取得
  const storesOptions = await getMerchantStoreOptions(params.merchantId);

  return (
    <DashboardShell>
      <DashboardHeader backToPrev heading={pointEvent.name} />

      {/* ポイント付与履歴タブ */}
      {pointEvent.applicationStatus === "APPROVED" ? (
        <PointEventTab
          tab="detail"
          pointEventId={params.pointEventId}
          merchantId={params.merchantId}
        />
      ) : null}

      {/* 開催終了している場合はメッセージを表示 */}
      {isExpired ? (
        <div className="flex w-full max-w-[448px] items-center gap-4 rounded-lg border border-destructive p-4 text-destructive">
          <AlertCircle className="size-6" />
          このイベントは終了しました
        </div>
      ) : null}

      {/* 申請ボタン */}
      {canEditRole ? (
        <PointEventApplicationButton
          merchantId={params.merchantId}
          id={params.pointEventId}
          requestStatus={pointEvent.applicationStatus}
        />
      ) : null}

      {/* QRコード生成ボタン */}
      <Suspense fallback={null}>
        <div className="flex gap-4">
          <GenerateMpmQrCodeButton
            label={pointEvent.name}
            value={pointEventUrl}
            disabled={pointEvent.applicationStatus !== "APPROVED"}
          />
        </div>
      </Suspense>

      {/* ポイントイベント更新フォーム */}
      <PointEventForm
        mode="display"
        data={pointEvent}
        pointCategories={pointCategories}
        readOnly={
          !canEditRole ||
          isExpired ||
          pointEvent.applicationStatus === "PENDING"
        }
        merchantId={params.merchantId}
        storeOptions={storesOptions}
      />

      {/* ポイントイベント削除ボタン */}
      {showDeleteButton ? (
        <DeletePointEventButton
          pointEvent={pointEvent}
          disabled={
            !canEditRole ||
            isExpired ||
            pointEvent.applicationStatus === "PENDING"
          }
          merchantId={params.merchantId}
        />
      ) : null}
    </DashboardShell>
  );
}
