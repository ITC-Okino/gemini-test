"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { Loader2Icon } from "lucide-react";
import { useState } from "react";

/**
 * [概要]
 * OAuth 同意画面のボタン。
 *
 * ユーザーが「許可」または「拒否」を選択できます。
 */
export function ConsentButtons() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function onConsent(approved: boolean) {
    try {
      setIsLoading(true);

      const result = await authClient.oauth2.consent({
        accept: approved,
      });

      // エラーがあればエラーを投げる
      if (result.error) {
        throw result.error;
      }

      // リダイレクトURIにリダイレクト
      if (result.data?.redirectURI) {
        window.location.href = result.data.redirectURI;
        return; //リダイレクトが発生するため、ここでreturnする
      }

      // リダイレクトURIが存在しない場合
      toast({
        title: "エラーが発生しました",
        description: "リダイレクトURIが取得できませんでした。",
        variant: "destructive",
      });
      setIsLoading(false);

      // リダイレクトURIが存在しない場合はエラーを投げる
    } catch (error) {
      console.error("同意処理でエラーが発生しました:", error);
      toast({
        title: "エラーが発生しました",
        description: "同意処理に失敗しました。もう一度お試しください。",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  }

  return (
    <div className="flex w-full gap-4">
      <Button
        className="flex-1"
        variant="destructive"
        disabled={isLoading}
        onClick={() => onConsent(false)}
      >
        拒否
      </Button>
      <Button
        className="flex-1"
        variant="default"
        disabled={isLoading}
        onClick={() => onConsent(true)}
      >
        {isLoading ? <Loader2Icon className="size-4 animate-spin" /> : "許可"}
      </Button>
    </div>
  );
}
