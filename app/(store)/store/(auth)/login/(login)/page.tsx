import { siteConfig } from "@/app/_config/site-config";
import { TypographyH2 } from "@/core/components/ui/typography";
import { Suspense } from "react";
import { UserAuthForm } from "./_components/user-auth-form";

export default async function LoginPage() {
  return (
    <div className="no-scrollbar flex w-screen flex-1 flex-col justify-center overflow-y-auto px-5 py-10">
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
            <TypographyH2 className="!text-xl font-medium">
              店舗用ログイン
            </TypographyH2>
            <p className="text-center text-sm">
              店舗用ログインにご利用いただく
              <br />
              メールアドレスを入力してください。
            </p>
          </div>
          <div className="w-full max-w-sm">
            <Suspense fallback={null}>
              <UserAuthForm />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
