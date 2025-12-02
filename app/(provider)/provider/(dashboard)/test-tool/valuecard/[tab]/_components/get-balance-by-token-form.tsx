"use client";

import React from "react";
import { useForm } from "react-hook-form";

import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import ErrorAlert from "@/core/components/error-alert";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Input } from "@/core/components/ui/input";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { getBalanceByTokenAction } from "../_service/get-balance-by-token-action";
import {
  GetBalanceByTokenModel,
  type GetBalanceByTokenModelType,
} from "../_service/models";
import DisplayDealResultWithPoint from "./display-deal-result-with-point";

type Balance = {
  pointBalance: number | undefined;
  valueBalance: number | undefined;
  valueExpire?: Date | undefined;
  pointExpire?: Date | undefined;
  errorCode?: string | undefined;
  errorMessage?: string | undefined;
};

export default function GetBalanceByTokenForm() {
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [balance, setBalance] = React.useState<Balance>();
  const [error, setError] = React.useState<ErrorResponseBody>();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GetBalanceByTokenModelType>({
    resolver: valibotResolver(GetBalanceByTokenModel),
  });

  async function onClickGetBalance(data: GetBalanceByTokenModelType) {
    setBalance(undefined);
    setError(undefined);
    setIsFetching(true);

    const result = await getBalanceByTokenAction({
      token: data.token,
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
        {error && (
          <ErrorAlert description={error?.description} title={error?.title} />
        )}
        <DisplayWithLabel
          error={errors.token?.message as string | undefined}
          label="カードトークン"
          name="token"
        >
          <Input {...register("token")} placeholder="カードトークンを入力" />
        </DisplayWithLabel>
        <Button className="w-fit" disabled={isFetching} type="submit">
          <ButtonLoader loading={isFetching ?? false} />
          残高照会
        </Button>
      </form>
      {balance && <DisplayDealResultWithPoint data={balance} />}
    </div>
  );
}
