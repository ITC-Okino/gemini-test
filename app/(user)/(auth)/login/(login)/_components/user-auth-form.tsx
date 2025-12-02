"use client";

import { buttonVariants } from "@/core/components/ui/button";
import { Input } from "@/core/components/ui/input";
import { Label } from "@/core/components/ui/label";
import { useToast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { defineMagicLinkQuery } from "@/core/lib/auth/plugins/magic-link-client";
import { cn } from "@/core/lib/utils";
import { placeholders } from "@/core/lib/utils/placeholders";
import { emailSchema } from "@/core/lib/valibot/schemas/basic";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { type InferOutput, object } from "valibot";
import { isInactiveUserStatusAction } from "../_service/check-inactive-user-action";

/**
 * ユーザー認証フォーム
 */
const UserAuthFormModel = object({
  email: emailSchema,
});

type FormData = InferOutput<typeof UserAuthFormModel>;

export function UserAuthForm() {
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<FormData>({
    resolver: valibotResolver(UserAuthFormModel),
  });

  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const isDisabled = isLoading;

  // アクションのエラーやバリデーションエラーのうち１つ
  const errorMessage = actionError || formErrors?.email?.message;

  async function onSubmit(data: FormData) {
    try {
      setIsLoading(true);

      // 入力したメールアドレスのユーザーが有効かどうかをチェックする
      const email = data.email.toLowerCase();
      const isInactive = await isInactiveUserStatusAction(email);
      if (isInactive) {
        // 利用者アカウントが存在するが、無効なアカウントの場合は専用のエラーを返す
        setActionError(
          "お客さまのご利用は制限されています。\n" +
            "ご利用を再開するには、自治体へお問合せください。",
        );
        return;
      }

      // サインイン関数を呼ぶ
      await authClient.signIn.magicLink(
        {
          email,
          callbackURL:
            searchParams.get("callbackUrl") ||
            `/select?${searchParams.toString()}`,
        },
        {
          throw: true,
          query: defineMagicLinkQuery({
            type: "login:user",
          }),
        },
      );

      // 成功時はメッセージを表示
      setActionError(null);
      return toast({
        title: "認証メールをお送りしました。",
        description: (
          <>
            {email}に認証メールをお送りしました。
            <br />
            メールに記載されているURLをクリックすると、ログインが完了します。
            はじめてログインされる方は、新規会員登録のための情報登録をお願いいたします。
          </>
        ),
      });

      // エラー時はエラーを表示
    } catch {
      setActionError(null);
      return toast({
        title: "ログインできませんでした",
        description:
          "認証に失敗したためログインできませんでした。時間をおいて再度お試しください。",
        variant: "destructive",
      });

      // 処理完了時はローディングを解除
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={cn("grid gap-6")}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6">
          <div className="grid gap-1">
            <Label className="sr-only" htmlFor="email">
              Email
            </Label>
            <Input
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              disabled={isDisabled}
              id="email"
              placeholder={placeholders.mailAddress}
              type="email"
              {...register("email")}
            />
          </div>
          <button
            className={cn(
              buttonVariants({
                size: "lg",
              }),
            )}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
            <span className="font-bold">メールアドレスを認証</span>
          </button>
          {errorMessage ? (
            <pre className="whitespace-pre-wrap px-1 text-red-600 text-sm">
              {errorMessage}
            </pre>
          ) : undefined}
        </div>
      </form>
    </div>
  );
}
