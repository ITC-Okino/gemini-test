/**
 * [概要]
 * バリューカードのチャージ
 */
"use client";

import React from "react";
import { useForm } from "react-hook-form";

import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import ErrorAlert from "@/core/components/error-alert";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Input } from "@/core/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import type { ChargeCardResponse } from "@/core/lib/coupon-system/services/card/charge";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { placeholders } from "@/core/lib/utils/placeholders";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { chargeAction } from "../_service/charge-action";
import { ChargeModel, type ChargeModelType } from "../_service/models";
import DisplayDealResultWithPoint from "./display-deal-result-with-point";

/**
 * （テスト用）
 * バリューカードのチャージ
 */
export default function ChargeForm() {
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [data, setData] = React.useState<ChargeCardResponse>();
  const [error, setError] = React.useState<ErrorResponseBody>();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ChargeModelType>({
    resolver: valibotResolver(ChargeModel),
  });

  // チャージ
  async function onClickCharge(data: ChargeModelType) {
    // 初期化
    setData(undefined);
    setError(undefined);
    setIsFetching(true);

    // チャージ実行
    const response = await chargeAction({
      cardNo: data.cardNo,
      pinCode: data.pinCode,
      type: data.type,
      volume: data.volume,
    });

    if (response.ok === true) {
      setData(response.data);
    } else {
      setError(response.cause);
    }

    setIsFetching(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        className="flex max-w-sm flex-col gap-5"
        onSubmit={handleSubmit(onClickCharge)}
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
        {/* タイプ */}
        <DisplayWithLabel
          error={errors.type?.message as string | undefined}
          label="値の種類"
          name="type-label"
        >
          <Select
            onValueChange={(value) => {
              setValue("type", value as "POINT" | "VALUE");
            }}
          >
            <SelectTrigger className="">
              <SelectValue placeholder={placeholders.select} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem key="AMOUNT" value="VALUE">
                基本バリュー
              </SelectItem>
              <SelectItem key="POINT" value="POINT">
                ポイント
              </SelectItem>
            </SelectContent>
          </Select>
        </DisplayWithLabel>
        {/* 数量 */}
        <DisplayWithLabel
          error={errors.volume?.message as string | undefined}
          label="数量"
          name="volume"
        >
          <Input
            placeholder={placeholders.number}
            type="number"
            {...register("volume", { valueAsNumber: true })}
          />
        </DisplayWithLabel>
        <Button className="w-fit" disabled={isFetching} type="submit">
          <ButtonLoader loading={isFetching ?? false} />
          チャージ
        </Button>
      </form>
      {/* 結果の表示 */}
      {data && (
        <DisplayDealResultWithPoint data={data.successTransactions[0] || {}} />
      )}
    </div>
  );
}
