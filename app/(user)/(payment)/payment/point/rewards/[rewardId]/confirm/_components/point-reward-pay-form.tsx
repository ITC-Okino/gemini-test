"use client";

import { refreshUserAccountCardBalanceCache } from "@/app/(user)/_service/account/use-cached-user-account-card-with-balance";
import {
  PaymentProcessingDialog,
  type PaymentProcessingDialogDisplayProps,
} from "@/app/_components/payment/payment-processing-dialog";
import DataDisplay from "@/core/components/data-form/data-display";
import { Button } from "@/core/components/ui/button";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { PointRewardCategory } from "@/db/schema/point.enum";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { safeParse } from "valibot";
import { OdakyuOneRequiredAlert } from "../../../../_components/odakyu-one-required-alert";
import { canPayPointReward } from "../../_utils/can-pay-point-reward";
import type { PayPointRewardModelType } from "../_service/model";
import {
  PayPointRewardModel,
  UpdatePointRewardShipmentModel,
} from "../_service/model";
import { payPointRewardAction } from "../_service/pay-point-reward-action";

type Props = {
  rewardId: string;
  rewardCategory: PointRewardCategory;
  isExpiredReward?: boolean;
  isLinkedOdakyuOne?: boolean;
  count?: number;
  requiredPoint: number;
  pointBalance: number;
  initialUserShipment?: PayPointRewardModelType["shipment"];
};

/**
 * [概要]
 * ポイント交換商品のお届け先入力フォーム
 */
export default function PointRewardPayForm({
  rewardId,
  rewardCategory,
  isExpiredReward,
  isLinkedOdakyuOne,
  count,
  requiredPoint,
  pointBalance,
  initialUserShipment,
}: Props) {
  const router = useRouter();

  // お届け先
  const [userShipment, setUserShipment] = useState(initialUserShipment);

  // 支払い可否を判定
  const canPay = useMemo(
    () => canPayPointReward({ pointBalance, requiredPoint, count }),
    [pointBalance, requiredPoint, count],
  );

  // バリデーションのエラーメッセージ
  const [validationErrorMessage, setValidationErrorMessage] = useState<
    string | null
  >(null);

  // 表示が必要なエラーメッセージ
  const staticErrorMessage = isExpiredReward
    ? "交換期限が過ぎています。"
    : !canPay
      ? "交換に必要なポイントが不足しています。"
      : validationErrorMessage;

  // 処理中のダイアログの表示有無
  const [isProcessing, startProcessingTransition] = useTransition();

  // 交換上限超過ダイアログの表示有無
  const [hasError, setHasError] = useState(false);
  const [dialogProps, setDialogProps] =
    useState<PaymentProcessingDialogDisplayProps>({});

  // 申し込みボタンを押したときの処理
  function onSubmit() {
    if (isProcessing || hasError) return;

    const safePayInput = safeParse(PayPointRewardModel, {
      rewardCategory,
      rewardId,
      count,
      shipment: userShipment,
    });

    // バリデーションエラーの場合はエラーメッセージを表示
    if (!safePayInput.success) {
      setValidationErrorMessage(
        safePayInput.issues.map((issue) => issue.message).join(", "),
      );
      return;
    }

    startProcessingTransition(async () => {
      // ポイント交換を実行
      const result = await payPointRewardAction({
        data: safePayInput.output,
      }).catch(() => null);

      // 残高キャッシュを更新
      refreshUserAccountCardBalanceCache();

      // ポイント交換に失敗した場合
      if (!result || !result.ok) {
        setHasError(true);

        const { title, description } = result ? result.cause : {};

        if (title === "交換数が上限数を超えています。") {
          setDialogProps({
            failedTitle: "ポイントを交換できませんでした",
            failedDescription: (
              <>
                この商品は交換可能な上限を超えたため、交換できませんでした。
                <br />
                他の商品から選択してください。
              </>
            ),
          });
          return;
        }

        setDialogProps({
          failedTitle: title || "商品の交換に失敗しました。",
          failedDescription: description || errorMessages.SERVER_RESPONSE_ERROR,
        });
        return;
      }

      // タイムアウトした場合
      if (result.data.hasTimeout) {
        setHasError(true);
        setDialogProps({}); // デフォルトのメッセージを表示
        return;
      }

      // ポイント交換に成功した場合
      const status = result.data.isSuccess ? "success" : "error";
      router.replace(
        `/payment/point/rewards/${rewardId}/${result.data.paymentOrderId}/${status}`,
      );
    });
  }

  return (
    <div className="p-4">
      {initialUserShipment && userShipment ? (
        <div className="mb-8 flex flex-col gap-4 rounded-xl border p-4">
          <div className="font-semibold">お届け先</div>

          <DataDisplay
            defaultValues={userShipment}
            model={UpdatePointRewardShipmentModel}
            action={async ({ data }) => {
              setUserShipment({ ...userShipment, ...data });
              return { ok: true, data };
            }}
            objectDef={{
              title: "お届け先",
              fields: {
                // お名前
                name: {
                  label: "氏名",
                  type: "text",
                  required: true,
                  placeholder: placeholders.name,
                },
                // 住所
                address: {
                  label: "配送先住所",
                  type: "user-account-address",
                  required: true,
                },
              },
            }}
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-6">
        {rewardCategory === "OP_GIFT" && !isLinkedOdakyuOne ? (
          <OdakyuOneRequiredAlert />
        ) : (
          <div className="flex flex-col gap-1">
            {staticErrorMessage ? (
              <span className="mb-2 text-center text-red-500 text-xs">
                {staticErrorMessage}
              </span>
            ) : null}
            <Button
              disabled={!!staticErrorMessage || isProcessing}
              onClick={onSubmit}
            >
              申し込む
            </Button>
          </div>
        )}

        <Button variant="secondary" onClick={() => router.back()}>
          キャンセル
        </Button>
      </div>

      <PaymentProcessingDialog
        open={isProcessing || hasError}
        failed={hasError}
        fallbackPath="/points/rewards"
        fallbackButtonText="他の商品を見る"
        {...dialogProps}
      />
    </div>
  );
}
