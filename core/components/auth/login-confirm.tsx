"use client";

import Link from "next/link";

import { siteConfig } from "@/app/_config/site-config";
import { cn } from "@/core/lib/utils";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button, buttonVariants } from "../ui/button";

export default function LoginConfirm({
  title,
  accountName,
  email,
  loginPath,
  loginUrl,
}: {
  title: string;
  accountName?: string;
  email?: string;
  loginPath: string;
  loginUrl: string;
}) {
  const router = useRouter();
  const [isRedirecting, startRedirectTransition] = useTransition();

  function login() {
    if (isRedirecting) return;
    startRedirectTransition(() => {
      router.replace(loginUrl);
    });
  }

  return (
    <div
      className={cn(
        "flex h-full w-full flex-1 items-center justify-center p-5",
      )}
    >
      <div className="container mt-10 flex max-w-xl flex-col gap-9 rounded-2xl bg-background p-10">
        {/* ロゴ */}
        <img
          alt={siteConfig.name}
          src="/images/logo.svg"
          height="40"
          className="h-10 self-start"
        />
        {/* コンテンツ */}
        <div className="flex flex-col gap-4">
          <div className="font-semibold text-2xl">{title}</div>
          <div className="mb-4 flex flex-col gap-2">
            {accountName && <span>{accountName}</span>}
            {email && <span>{email}</span>}
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-end">
            {/* 別のアカウントでログイン */}
            <Link
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "w-full sm:w-fit",
              )}
              href={loginPath}
              prefetch={false}
            >
              別のアカウントでログイン
            </Link>
            {/* ログイン */}
            <Button
              size="lg"
              className="w-full sm:w-fit"
              onClick={login}
              disabled={isRedirecting}
            >
              ログイン
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
