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

/**
 * ユーザー認証フォーム
 */
const UserAuthFormModel = object({
  email: emailSchema,
});

type FormData = InferOutput<typeof UserAuthFormModel>;

export function UserAuthForm() {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: valibotResolver(UserAuthFormModel),
  });
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const searchParams = useSearchParams();
  const isDisabled = isLoading;

  async function onSubmit(data: FormData) {
    try {
      setIsLoading(true);

      // サインインを実行
      await authClient.signIn.magicLink(
        {
          email: data.email.toLowerCase(),
          callbackURL: searchParams.get("callbackUrl") || "/merchant/select",
        },
        {
          throw: true,
          query: defineMagicLinkQuery({
            type: "login:merchant",
          }),
        },
      );

      // 成功時はメッセージを表示
      return toast({
        title: "メールを確認してください",
        description:
          "ログイン用のリンクをメールで送信しました。メールが届かない場合、迷惑メールに振り分けられていないかご確認ください。",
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
      setIsLoading(false);
    }
  }

  return (
    <div className={cn("grid gap-6")}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-3">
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
              placeholder={placeholders.email}
              type="email"
              {...register("email")}
            />
            {errors?.email && (
              <p className="px-1 text-red-600 text-xs">
                {errors.email.message}
              </p>
            )}
          </div>
          <button className={cn(buttonVariants())} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
            メールアドレスを認証
          </button>
        </div>
      </form>
    </div>
  );
}
