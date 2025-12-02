"use client";

import { Button } from "@/core/components/ui/button";
import { toast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { genericOAuthOdakyuOneProviderId } from "@/core/lib/auth/plugins/generic-oauth-client";

/**
 * 小田急オーネ認証フォーム
 */
export default function OdakyuOneAuthForm() {
  async function onSubmit() {
    try {
      const callbackURL = "/select";
      await authClient.signIn.oauth2(
        {
          providerId: genericOAuthOdakyuOneProviderId,
          callbackURL,
          errorCallbackURL: callbackURL,
          scopes: ["openid", "email", "terms", "confirmation"],
        },
        { throw: true },
      );
    } catch {
      toast({
        variant: "destructive",
        title: "認証に失敗しました",
        description: "再度お試しください。",
      });
    }
  }

  return (
    <form action={onSubmit} className="w-full">
      <Button
        className="flex w-full justify-center"
        variant="outline"
        size="lg"
      >
        <img
          src="/images/third-party-login-icon/odakyu-one.png"
          alt="小田急オーネ認証"
          className="mr-2 size-7 "
        />
        <span className="text-[#008BCF]">小田急ONE ID でログイン</span>
      </Button>
    </form>
  );
}
