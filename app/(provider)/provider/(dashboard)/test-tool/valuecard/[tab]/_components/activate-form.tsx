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
import type { ActivateCardResponse } from "@/core/lib/coupon-system/services/card/activate";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { placeholders } from "@/core/lib/utils/placeholders";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { activateAction } from "../_service/activate-action";
import type { ActivateModelType } from "../_service/models";
import { ActivateModel } from "../_service/models";
import DisplayDealResultWithPoint from "./display-deal-result-with-point";

/**
 * （テスト用）
 * バリューカードのアクティベート
 */
export default function ActivateForm() {
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [data, setData] = React.useState<ActivateCardResponse>();
  const [error, setError] = React.useState<ErrorResponseBody>();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ActivateModelType>({
    resolver: valibotResolver(ActivateModel),
  });

  // アクティベート
  async function onClickActivate(data: ActivateModelType) {
    // 初期化
    setData(undefined);
    setError(undefined);
    setIsFetching(true);

    // カードのアクティベート
    const result = await activateAction({
      cardNo: data.cardNo,
      pinCode: data.pinCode,
    });

    if (result.ok === true) {
      setData(result.data);
    } else {
      setError(result.cause);
    }

    setIsFetching(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        className="flex max-w-sm flex-col gap-5"
        onSubmit={handleSubmit(onClickActivate)}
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
          アクティベート
        </Button>
      </form>
      {/* 結果の表示 */}
      {data && (
        <DisplayDealResultWithPoint data={data.successTransactions[0] || {}} />
      )}
    </div>
  );
}
