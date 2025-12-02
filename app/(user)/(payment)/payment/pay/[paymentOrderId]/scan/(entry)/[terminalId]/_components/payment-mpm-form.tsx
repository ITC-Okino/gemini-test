"use client";

import { refreshUserAccountCardBalanceCache } from "@/app/(user)/_service/account/use-cached-user-account-card-with-balance";
import { PaymentProcessingDialog } from "@/app/_components/payment/payment-processing-dialog";
import { Button } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { safeParse } from "valibot";
import { payMPMInputSchema } from "../_service/model";
import type { PayMPMActionInput } from "../_service/model";
import { payMPMAction } from "../_service/pay-mpm-action";

type Props = {
  merchantStoreId: string;
  paymentOrderId: string;
  valueBalance: number;
  pointBalance: number;
  shouldUsePoint: boolean;
};

export function PaymentMPMForm(props: Props) {
  const router = useRouter();

  const [volume, setVolume] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  // 支払いに使用する情報
  const input: PayMPMActionInput = {
    volume,
    shouldUsePoint: props.shouldUsePoint,
    valueBalance: props.valueBalance,
    pointBalance: props.pointBalance,
    paymentOrderId: props.paymentOrderId,
    merchantStoreId: props.merchantStoreId,
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: input は確認しない
  const payInputError = useMemo(
    () => safeParse(payMPMInputSchema, input).issues?.[0]?.message,
    [volume, props.shouldUsePoint],
  );

  // バリデーションエラーが存在しているかどうか
  const isErrorPayInput = !!payInputError;

  // 支払いフォームの送信中かどうか
  const [isSubmitting, startSubmitTransition] = useTransition();
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isInvalidPayInput || hasError) return;
    startSubmitTransition(async () => {
      // 支払いを実行
      const result = await payMPMAction(input).catch(() => null);

      // 残高キャッシュを更新
      refreshUserAccountCardBalanceCache();

      // 支払いに失敗した場合、エラーダイアログを表示
      if (!result || !result.ok) {
        setHasError(true);
        setErrorMessage(result?.cause.title);
        return;
      }

      // タイムアウトエラーの場合はタイムアウトエラーを表示
      if (result.data.hasTimeout) {
        setHasError(true);
        setErrorMessage(undefined);
        return;
      }

      // 支払い結果ページへ遷移
      const resultPath = result.data.isSuccess ? "success" : "error";
      return router.replace(
        `/payment/pay/${props.paymentOrderId}/${resultPath}`,
      );
    });
  }

  // 入力を防止している場合
  const isInvalidPayInput = isErrorPayInput || isSubmitting || !volume;
  const [isFocusedVolumeInput, setIsFocusedVolumeInput] = useState(false);

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <div className="flex flex-col gap-2">
        <div className="text-sm">支払い金額を入力</div>
        <div className="flex flex-col gap-3">
          <div
            className={cn(
              "flex items-end gap-2 border-b-[1px] py-2 focus:border-primary",
              isErrorPayInput && "!border-red-500 text-red-500",
              isFocusedVolumeInput && "border-primary",
            )}
            onFocus={() => setIsFocusedVolumeInput(true)}
            onBlur={() => setIsFocusedVolumeInput(false)}
          >
            <input
              id="volume"
              className="w-full text-right font-bold text-3xl outline-none"
              type="text"
              pattern="[0-9]*"
              inputMode="numeric"
              autoComplete="off"
              min={0}
              value={volume.toString()}
              onChange={(e) => setVolume(Number(e.target.value) || 0)}
            />
            <label htmlFor="volume" className="text-sm">
              円
            </label>
          </div>
          {payInputError ? (
            <span className="text-right text-red-500 text-xs">
              {payInputError}
            </span>
          ) : null}
        </div>
      </div>

      <Button
        className="disabled:bg-[#171717] disabled:text-primary-foreground"
        size="lg"
        disabled={isInvalidPayInput}
      >
        支払う
      </Button>

      {/* 支払い中に表示するダイアログ */}
      <PaymentProcessingDialog
        open={isSubmitting || hasError}
        failed={hasError}
        failedMessage={errorMessage}
        fallbackPath="/"
        fallbackButtonText="トップへ"
      />
    </form>
  );
}
