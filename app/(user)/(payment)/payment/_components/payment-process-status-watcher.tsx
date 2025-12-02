"use client";

import { refreshUserAccountCardBalanceCache } from "@/app/(user)/_service/account/use-cached-user-account-card-with-balance";
import { PaymentProcessingDialog } from "@/app/_components/payment/payment-processing-dialog";
import { useRouter } from "next/navigation";
import { usePartySocket } from "partysocket/react";
import { useEffect, useState, useTransition } from "react";
import { safeParse } from "valibot";
import { PaymentProcessStatusPayloadSchema } from "../../../../../party/model";

/**
 * 決済結果を監視する。
 */
export function PaymentProcessStatusWatcher({
  userAccountId,
}: {
  userAccountId: string;
}) {
  const router = useRouter();

  const [isOpenProcessingDialog, setIsOpenProcessingDialog] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isTransitioningPage, startTransitionPage] = useTransition();

  usePartySocket({
    host: process.env.NEXT_PUBLIC_PARTYKIT_HOST,
    room: `payment-process-status:${userAccountId}`,
    onMessage(event) {
      // 残高キャッシュを更新
      refreshUserAccountCardBalanceCache();

      // ペイロードをパース
      const payloadResult = safeParse(
        PaymentProcessStatusPayloadSchema,
        JSON.parse(event.data),
      );

      // パースに失敗した場合は処理を中断する
      if (!payloadResult.success) {
        // ダイアログが開き続けてしまうことを念の為防止
        setIsOpenProcessingDialog(false);
        return;
      }

      // パースに成功した場合は情報を取得
      const payload = payloadResult.output;
      if (payload.paymentStatus === "PROCESSING") {
        setIsOpenProcessingDialog(true);
        return;
      }

      // 決済が正常に終了しなかった場合、エラーダイアログを表示する
      if (payload.paymentStatus === "UNEXPECTED_ERROR") {
        setIsOpenProcessingDialog(false);
        setHasError(true);
        setErrorMessage(payload.paymentErrorMessage);
        return;
      }

      // 決済がタイムアウトした場合、エラーダイアログを表示する
      if (payload.paymentHasTimeout) {
        setIsOpenProcessingDialog(false);
        setHasError(true);
        setErrorMessage(undefined);
        return;
      }

      if (
        !payload.pointRewardPaymentOrderId &&
        payload.paymentType === "POINT_REWARD_USE"
      ) {
        setIsOpenProcessingDialog(false);
        setHasError(true);
        setErrorMessage(undefined);
        return;
      }

      // 決済ステータスをもとにパスを算出
      const status = payload.paymentStatus === "SUCCESS" ? "success" : "error";
      // 遷移する
      startTransitionPage(() => {
        if (payload.paymentType === "POINT_REWARD_USE") {
          const searchParams = new URLSearchParams();
          searchParams.set("status", status);
          router.replace(
            `/payment/point/rewards/history/${payload.pointRewardPaymentOrderId}?${searchParams.toString()}`,
          );
        } else {
          // 決済タイプをもとにパスを算出
          const paymentType = payload.paymentType === "PAY" ? "pay" : "charge";
          router.replace(
            `/payment/${paymentType}/${payload.paymentOrderId}/${status}`,
          );
        }
      });
    },
  });

  useEffect(() => {
    // 遷移が完了したらダイアログを閉じる
    if (!isTransitioningPage) {
      setIsOpenProcessingDialog(false);
    }
  }, [isTransitioningPage]);

  return (
    <PaymentProcessingDialog
      open={isOpenProcessingDialog || hasError}
      failed={hasError}
      failedMessage={errorMessage}
      fallbackPath="/"
      fallbackButtonText="トップへ"
    />
  );
}
