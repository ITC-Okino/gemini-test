"use client";

import ErrorAlert from "@/core/components/error-alert";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useRouter } from "next/navigation";
import React from "react";
import { disconnectOdakyuOne } from "../../../../../../_service/oidc/odakyu-one/disconnect-odakyu-one-action";

/**
 * 小田急ONE(オーネ)アカウントを紐付けるボタン
 */
export default function AddOdakyuOneAccountButton() {
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [error, setError] = React.useState<{
    title: string;
    description?: string;
  } | null>(null);
  const isMutating = isFetching || isPending;

  const router = useRouter();

  async function onClickRemoveOdakyuOneAccount() {
    setIsFetching(true);
    setError(null);
    const result = await disconnectOdakyuOne();
    if (result.ok === true) {
      startTransition(() => {
        router.refresh();
      });
    } else {
      setError({
        title: result.cause.title,
        description: result.cause.description,
      });
    }
    setIsFetching(false);
  }

  return (
    <>
      {/* エラーがある場合はエラーを表示 */}
      {error ? (
        <ErrorAlert title={error.title} description={error.description} />
      ) : null}
      <Button
        className="flex w-full justify-center"
        variant="destructive"
        disabled={isMutating}
        size="lg"
        onClick={onClickRemoveOdakyuOneAccount}
      >
        <ButtonLoader loading={isMutating} />
        <span className="">小田急ONE ID 連携を解除</span>
      </Button>
    </>
  );
}
