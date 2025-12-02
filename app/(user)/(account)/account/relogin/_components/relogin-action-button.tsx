"use client";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { defineMagicLinkQuery } from "@/core/lib/auth/plugins/magic-link-client";
import React from "react";

type Props = {
  email: string;
  callbackUrl?: string;
};

/**
 * 再ログイン時に認証メールを送信するボタン
 */
export default function ReloginActionButton(props: Props) {
  const [isPending] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending;

  const { toast } = useToast();

  async function onClickRelogin() {
    try {
      setIsFetching(true);

      // サインインを実行
      await authClient.signIn.magicLink(
        {
          email: props.email.toLowerCase(),
          callbackURL: props.callbackUrl || "/select",
        },
        {
          throw: true,
          query: defineMagicLinkQuery({
            type: "login:user",
          }),
        },
      );

      // 成功時はメッセージを表示
      return toast({
        title: "認証メールをお送りしました。",
        description: (
          <>
            {props.email}に認証メールをお送りしました。
            <br />
            メールに記載されているURLをクリックすると、ログインが完了します。
            はじめてログインされる方は、新規会員登録のための情報登録をお願いいたします。
          </>
        ),
      });

      // エラー時はエラーを表示
    } catch {
      return toast({
        title: "ログインできませんでした",
        description:
          "認証に失敗したためログインできませんでした。時間をおいて再度お試しください。",
        variant: "destructive",
      });

      // 処理完了時はローディングを解除
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <Button disabled={isMutating} size="lg" onClick={onClickRelogin}>
      <ButtonLoader loading={isMutating} />
      認証メールを送信
    </Button>
  );
}
