"use client";

import React from "react";
import { useForm } from "react-hook-form";

import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import ErrorAlert from "@/core/components/error-alert";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Input } from "@/core/components/ui/input";
import type { TokenizationSuccessResponse } from "@/core/lib/coupon-system/model/tokenization";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { placeholders } from "@/core/lib/utils/placeholders";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { issueTokenAction } from "../_service/issue-token-action";
import { IssueTokenModel, type IssueTokenModelType } from "../_service/models";
import DisplayDealResultWithPoint from "./display-deal-result-with-point";

export default function IssueTokenForm() {
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [token, setToken] =
    React.useState<TokenizationSuccessResponse["result"]>();
  const [error, setError] = React.useState<ErrorResponseBody>();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IssueTokenModelType>({
    resolver: valibotResolver(IssueTokenModel),
  });

  async function onClickIssueToken(data: IssueTokenModelType) {
    setToken(undefined);
    setError(undefined);
    setIsFetching(true);

    const result = await issueTokenAction({
      cardNo: data.cardNo,
    });

    if (result.ok === true) {
      setToken(result.data.result);
    } else {
      setError(result.cause);
    }
    setIsFetching(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        className="flex max-w-sm flex-col gap-5"
        onSubmit={handleSubmit(onClickIssueToken)}
      >
        {error && (
          <ErrorAlert description={error?.description} title={error?.title} />
        )}
        <DisplayWithLabel
          error={errors.cardNo?.message as string | undefined}
          label="カード番号"
          name="cardNo"
        >
          <Input {...register("cardNo")} placeholder={placeholders.cardNo} />
        </DisplayWithLabel>
        <Button className="w-fit" disabled={isFetching} type="submit">
          <ButtonLoader loading={isFetching ?? false} />
          トークン発行
        </Button>
      </form>
      {token && <DisplayDealResultWithPoint data={token} />}
    </div>
  );
}
