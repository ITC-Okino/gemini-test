import { Suspense } from "react";

import { siteConfig } from "@/app/_config/site-config";
import { TypographyH2 } from "@/core/components/ui/typography";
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
        <div className="flex w-full max-w-sm flex-col items-center gap-6 rounded-2xl border bg-white p-6">
          {/* 新規申し込み */}
          <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <TypographyH2>ログイン</TypographyH2>
            <p>メールアドレスを認証してください</p>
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
