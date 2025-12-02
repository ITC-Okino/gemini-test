import { siteConfig } from "@/app/_config/site-config";
import { odakyuOneOidcAccountConnectError } from "@/app/_service/oidc/constants";
import { TypographyH2 } from "@/core/components/ui/typography";
import { isOdakyuOneAuthEnabled } from "@/core/lib/utils/process";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import OdakyuOneAuthForm from "./_components/odakyu-one-auth-form";
import OrLabel from "./_components/or-label";
import { UserAuthForm } from "./_components/user-auth-form";

export default async function LoginPage(props: {
  searchParams: Promise<{
    error?: string;
  }>;
}) {
  const searchParams = await props.searchParams;

  // 小田急ONEのアカウント連携でエラーになるとログイン画面にerrorのクエリパラメータが付与されて呼び出されれる。
  if (
    searchParams.error &&
    searchParams.error === odakyuOneOidcAccountConnectError
  ) {
    redirect(
      // 小田急ONE ID 連携エラーの場合はリダイレクト
      `/account/oidc/odakyu-one?error=${odakyuOneOidcAccountConnectError}`,
    );
  }

  return (
    <div className="flex w-full flex-1 flex-col justify-center px-5 py-10">
      <div className="flex w-full flex-col items-center justify-center space-y-10">
        {/* ロゴ */}
        <img
          alt={siteConfig.name}
          src="/images/logo.svg"
          height="40"
          className="h-10"
        />
        <div className="flex w-full max-w-sm flex-col items-center gap-6 rounded-2xl border bg-background p-6">
          <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <TypographyH2 className="!text-2xl font-medium">
              ログイン・会員登録
            </TypographyH2>
            <p className="text-center">
              ログインにご利用いただく
              <br />
              メールアドレスを入力してください。
            </p>
          </div>
          <div className="w-full max-w-sm">
            <Suspense fallback={null}>
              <UserAuthForm />
            </Suspense>
          </div>
          {/* 小田急オーネログインボタン */}
          {isOdakyuOneAuthEnabled && (
            <Suspense fallback={null}>
              {/* または ラベル */}
              <OrLabel />
              {/* 小田急オーネログインボタン */}
              <OdakyuOneAuthForm />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}
