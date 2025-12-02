"use client";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { authClient } from "@/core/lib/auth/client";
import { genericOAuthOdakyuOneProviderId } from "@/core/lib/auth/plugins/generic-oauth-client";
import React from "react";

/**
 * 小田急ONE(オーネ)アカウントを紐付けるボタン。
 */
export default function AddOdakyuOneAccountButton() {
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching;

  async function onClickAddOdakyuOneAccount() {
    try {
      setIsFetching(true);

      // アカウントリンクを実行
      await authClient.oauth2.link({
        providerId: genericOAuthOdakyuOneProviderId,
        callbackURL: "/account/oidc/odakyu-one",
      });

      // エラーが発生した場合はローディングを解除
    } catch {
      setIsFetching(false);
    }
  }

  return (
    <>
      {/* エラーがある場合はエラーを表示 */}

      <Button
        className="flex w-full justify-center"
        variant="outline"
        disabled={isMutating}
        size="lg"
        onClick={onClickAddOdakyuOneAccount}
      >
        {isMutating ? (
          <ButtonLoader loading={isMutating} />
        ) : (
          <img
            src="/images/third-party-login-icon/odakyu-one.png"
            alt="小田急オーネ認証"
            className="mr-2 size-7 "
          />
        )}
        <span className="text-[#008BCF]">小田急ONE ID を連携</span>
      </Button>
    </>
  );
}
