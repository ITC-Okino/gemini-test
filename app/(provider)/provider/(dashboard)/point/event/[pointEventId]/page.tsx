import DeletePointEventButton from "@/app/_components/point/event/delete-point-event-button";
import GenerateMpmQrCodeButton from "@/app/_components/qrcode/generate-mpm-qr-code-button";
import { checkPointEventRelatedData } from "@/app/_service/point/event/pointEventId/check-point-event-related-data";
import { getPointEvent } from "@/app/_service/point/get-point-event";
import { listPointCategories } from "@/app/_service/point/list-point-categories";
import { listProviderDivisions } from "@/app/_service/point/list-provider-divisions";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PointEventForm from "../_components/point-event-form";
import PointEventTab from "../_components/point-event-tab";
import PointEventApplicationButton from "./_components/point-event-application-button";

type Props = {
  params: Promise<{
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

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者 or 自治体の担当者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ポイントイベントの編集権限チェック（スーパーユーザー or 自治体の管理者のみ）
  const canEditRole = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // ポイントイベントの取得
  const pointEvent = await getPointEvent({
    pointEventId: params.pointEventId,
  });
  if (!pointEvent) {
    return notFound();
  }

  // 承認前かどうか
  const isBeforeApproval =
    pointEvent.applicationStatus !== "APPROVED" && pointEvent.merchantId;

  const [showDeleteButton, pointCategories, providerDivisions] =
    await Promise.all([
      // 関連データの存在チェック
      canEditRole
        ? checkPointEventRelatedData({
            pointEventId: params.pointEventId,
          }).then(({ hasRelatedData }) => !hasRelatedData)
        : false,

      // ポイント種別一覧の取得
      listPointCategories(),

      // 部門一覧の取得
      listProviderDivisions(),
    ]);

  // ポイントイベントのURL
  const pointEventUrl = `${process.env.NEXT_PUBLIC_APP_URL}/payment/point/event/${params.pointEventId}`;

  // 開催終了しているかどうか
  const isExpired =
    DateTime.fromJSDate(pointEvent.validPeriod.validTo) < DateTime.now();

  // 加盟店が登録したポイントイベントかどうか
  const isMerchantPointEvent = pointEvent.merchantId !== null;

  return (
    <DashboardShell>
      <DashboardHeader backToPrev heading={pointEvent.name} />

      {/* タブ切り替え */}
      {!isBeforeApproval ? (
        <PointEventTab tab="detail" pointEventId={params.pointEventId} />
      ) : null}

      {/* 開催終了している場合はメッセージを表示 */}
      {isExpired ? (
        <div className="flex w-full max-w-[448px] items-center gap-4 rounded-lg border border-destructive p-4 text-destructive">
          <AlertCircle className="size-6" />
          このイベントは終了しました
        </div>
      ) : null}

      {/* QRコード生成ボタン */}
      {!isBeforeApproval ? (
        <Suspense fallback={null}>
          <div className="flex gap-4">
            <GenerateMpmQrCodeButton
              label={pointEvent.name}
              value={pointEventUrl}
            />

            {canEditRole ? (
              <Link
                className={buttonVariants({ variant: "outline" })}
                href={`/provider/point/event/${params.pointEventId}/manual`}
              >
                手動でポイント付与
              </Link>
            ) : null}
          </div>
        </Suspense>
      ) : null}

      {/* 申請承認ボタン */}
      {isBeforeApproval && pointEvent.merchantId && pointEvent.merchant.name ? (
        <PointEventApplicationButton
          merchantId={pointEvent.merchantId}
          id={params.pointEventId}
          requestStatus={pointEvent.applicationStatus}
          merchantName={pointEvent.merchant.name}
          readonly={!canEditRole}
        />
      ) : null}

      {/* イベント登録加盟店 */}
      {pointEvent.merchant.name ? (
        <div className="font-semibold">
          イベント登録加盟店：{pointEvent.merchant.name}
        </div>
      ) : null}

      {/* ポイントイベント登録・更新フォーム */}
      <PointEventForm
        mode="display"
        data={pointEvent}
        pointCategories={pointCategories}
        readOnly={!canEditRole || isExpired || isMerchantPointEvent}
        providerDivisionOptions={providerDivisions}
      />

      {/* ポイントイベント削除ボタン */}
      {showDeleteButton ? (
        <DeletePointEventButton
          pointEvent={pointEvent}
          disabled={!canEditRole || isExpired || isMerchantPointEvent}
        />
      ) : null}
    </DashboardShell>
  );
}
