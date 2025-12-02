"use client";

import { refreshUserAccountCardBalanceCache } from "@/app/(user)/_service/account/use-cached-user-account-card-with-balance";
import { PaymentProcessingDialog } from "@/app/_components/payment/payment-processing-dialog";
import ErrorCard from "@/core/components/error-card";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getGeolocationCurrentPosition } from "@/core/lib/utils/geo";
import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { safeParse } from "valibot";
import { acquirePointEventAction } from "../_service/acquire-point-event-action";
import { isRequiredLocationPointEventAction } from "../_service/is-required-location-point-event-action";

type Props = {
  pointEventId: string;
};

/**
 * ポイントイベント獲得を行うコンポーネント
 *
 * [補足]
 * - URL で開かれた時にポイントイベント獲得を行う必要があるため、useEffect でレンダリング時にポイントイベント獲得を行う
 * - GPS 情報を取得する必要があるため、サーバーコンポーネントだけでは完結できないので、クライアントコンポーネントにしている
 */
export default function PointEventAcquires({ pointEventId }: Props) {
  const router = useRouter();

  const [error, setError] = useState<{ title: string; description?: string }>();
  const isProcessingPayment = !error; // 1度しか実行されないため error がない限り処理中として扱う

  // ポイントイベント獲得を行う
  const acquirePointEvent = useCallback(async () => {
    try {
      // ポイントイベントIDを検証する
      const safePointEventId = safeParse(cuidSchema, pointEventId);
      if (!safePointEventId.success) {
        setError({
          title: "ポイントが受け取れませんでした",
          description: "無効なイベント、または無効なURLです",
        });
        return;
      }

      // ポイントイベントが位置情報を必要としているかどうかを確認する
      const isRequiredLocationResult = await isRequiredLocationPointEventAction(
        { pointEventId: safePointEventId.output },
      );
      if (!isRequiredLocationResult.ok) {
        setError({
          title: isRequiredLocationResult.cause.title,
          description: isRequiredLocationResult.cause.description,
        });
        return;
      }

      // 位置情報を取得する
      let geoPosition: GeolocationPosition | null = null;
      if (isRequiredLocationResult.data.isRequired) {
        // 位置情報を取得する（許可がない場合はリクエストする）
        geoPosition = await getGeolocationCurrentPosition().catch(() => null);
        if (!geoPosition) {
          setError({
            title: "位置情報が取得できませんでした",
            description: "位置情報の設定を確認してください",
          });
          return;
        }
      }

      // ポイントイベント取得のアクションを実行する
      const result = await acquirePointEventAction({
        data: {
          latitude: geoPosition?.coords.latitude,
          longitude: geoPosition?.coords.longitude,
          pointEventId: safePointEventId.output,
        },
      });

      // 残高キャッシュを更新
      refreshUserAccountCardBalanceCache();

      // エラーの場合はダイアログを表示する
      if (!result.ok) {
        setError({
          title: result.cause.title,
          description: result.cause.description || "",
        });
        return;
      }

      // 決済がタイムアウトした場合
      if (result.data.hasTimeout) {
        setError({
          title: "ポイントが受け取れませんでした",
          description: "決済がタイムアウトしました。",
        });
        return;
      }

      // 決済結果画面へ遷移する
      const path = result.data.isSuccess ? "success" : "error";
      const paymentOrderId = result.data.paymentOrderId;
      router.replace(`/payment/point/event/result/${paymentOrderId}/${path}`);

      // ↓ 予期せぬエラーが発生した場合
    } catch {
      setError({ title: errorMessages.UnexpectedError });
    }
  }, [pointEventId, router]);

  // ページがマウントされた時にポイントイベント獲得を行う
  useEffect(() => {
    acquirePointEvent();
  }, [acquirePointEvent]);

  return (
    <>
      {/** エラー表示（ローディングが完了するまで待機） */}
      {error ? (
        <ErrorCard
          title={error.title}
          description={error.description}
          fallbackButtons={[
            {
              label: "ポイント画面に戻る",
              className: "sm:w-full",
              path: "/payment/point",
              replace: true,
            },
          ]}
        />
      ) : null}

      {/** 処理中のダイアログ */}
      <PaymentProcessingDialog open={isProcessingPayment} />
    </>
  );
}
