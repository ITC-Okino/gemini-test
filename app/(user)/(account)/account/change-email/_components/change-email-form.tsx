"use client";

import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Input } from "@/core/components/ui/input";
import { useToast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { placeholders } from "@/core/lib/utils/placeholders";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { InferOutput } from "valibot";
import { ChangeEmailModel } from "../_service/models";

type FormData = InferOutput<typeof ChangeEmailModel>;

type Props = {
  currentEmail: string;
  required?: boolean;
};

/**
 * メールアドレス変更フォーム
 */
export function ChangeEmailForm(props: Props) {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: { oldEmail: props.currentEmail },
    resolver: valibotResolver(ChangeEmailModel),
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const isDisabled = isLoading;

  async function onSubmit(data: FormData) {
    try {
      setIsLoading(true);

      // 認証メールを送信
      await authClient.userAccount.changeEmail({
        newEmail: data.newEmail.toLowerCase(),
        callbackURL: "/account",
      });

      // 成功した場合は表示（認証メールの結果に関わらず表示）
      return toast({
        title: "認証メールを送信しました。",
        description: `${data.newEmail}に認証メールを送信しました。\nメールに記載されているURLをクリックするまでメールアドレスが変更されることはありません。`,
      });

      // エラーが発生した場合は表示
    } catch {
      return toast({
        variant: "destructive",
        title: "認証メールを送信できませんでした。",
        description:
          "認証メールを送信できませんでした。時間をおいて再度お試しください。",
      });

      // 処理が完了した場合はローディングを解除
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="text-sm">
        新しいメールアドレスに認証メールを送信します。メールに記載されている認証URLにアクセスするまではメールアドレスは変更されません。
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-3">
          <div className="grid gap-1">
            <DisplayWithLabel
              label="新しいメールアドレス"
              name="email"
              required={props.required}
              error={errors.newEmail?.message}
            >
              <Input
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect="off"
                disabled={isDisabled}
                id="email"
                type="email"
                placeholder={placeholders.email}
                required={props.required}
                {...register("newEmail")}
              />
            </DisplayWithLabel>
          </div>
          <div className="flex justify-end">
            <Button disabled={isLoading} size="lg" className="w-full sm:w-auto">
              <ButtonLoader loading={isLoading} />
              認証メールを送信
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
