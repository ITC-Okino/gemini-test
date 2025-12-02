/**
 * [概要]
 * バリューカードの残高照会
 */
"use client";

import React from "react";
import { useForm } from "react-hook-form";

import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import ErrorAlert from "@/core/components/error-alert";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Input } from "@/core/components/ui/input";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { placeholders } from "@/core/lib/utils/placeholders";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { getBalanceAction } from "../_service/get-balance-action";
import { GetBalanceModel, type GetBalanceModelType } from "../_service/models";
import DisplayDealResultWithPoint from "./display-deal-result-with-point";

type Balance = {
  pointBalance: number | undefined;
  valueBalance: number | undefined;
  valueExpire?: Date | undefined;
  pointExpire?: Date | undefined;
  errorCode?: string | undefined;
  errorMessage?: string | undefined;
};

/**
 * （テスト用）
 * バリューカードの残高照会
 */
export default function GetBalanceForm() {
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [balance, setBalance] = React.useState<Balance>();
  const [error, setError] = React.useState<ErrorResponseBody>();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GetBalanceModelType>({
    resolver: valibotResolver(GetBalanceModel),
  });

  async function onClickGetBalance(data: GetBalanceModelType) {
    // 初期化
    setBalance(undefined);
    setError(undefined);
    setIsFetching(true);

    // 残高照会
    const result = await getBalanceAction({
      cardNo: data.cardNo,
      pinCode: data.pinCode,
    });

    if (result.ok === true) {
      const valueExpire = result.data.expired?.valueExpire;
      const pointExpire = result.data.expired?.pointExpire;

      const data: Balance = {
        pointBalance: result.data.result.pointBalance || 0,
        valueBalance: result.data.result.valueBalance || 0,
        valueExpire: valueExpire ? new Date(valueExpire) : undefined,
        pointExpire: pointExpire ? new Date(pointExpire) : undefined,
      };

      if (result.data.result.originalErrorCode) {
        data.errorCode = result.data.result.originalErrorCode;
      }
      if (result.data.result.originalErrorMessage) {
        data.errorMessage = result.data.result.originalErrorMessage;
      }

      setBalance(data);
    } else {
      setError(result.cause);
    }
    setIsFetching(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        className="flex max-w-sm flex-col gap-5"
        onSubmit={handleSubmit(onClickGetBalance)}
      >
        {/* アラートの表示 */}
        {error && (
          <ErrorAlert description={error?.description} title={error?.title} />
        )}
        {/* カード番号 */}
        <DisplayWithLabel
          error={errors.cardNo?.message as string | undefined}
          label="カード番号"
          name="cardNo"
        >
          <Input {...register("cardNo")} placeholder={placeholders.cardNo} />
        </DisplayWithLabel>
        {/* ピンコード */}
        <DisplayWithLabel
          error={errors.pinCode?.message as string | undefined}
          label="ピンコード"
          name="pinCode"
        >
          <Input {...register("pinCode")} placeholder={placeholders.pinCode} />
        </DisplayWithLabel>
        <Button className="w-fit" disabled={isFetching} type="submit">
          <ButtonLoader loading={isFetching ?? false} />
          残高照会
        </Button>
      </form>
      {/* 結果の表示 */}
      {balance && <DisplayDealResultWithPoint data={balance} />}
    </div>
  );
}
