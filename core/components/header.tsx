"use client";

import { cn } from "@/core/lib/utils";
import { ArrowLeft, Loader2, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { useSignOut } from "../lib/auth/utils/sign-out";
import { Badge } from "./ui/badge";
import { Button, buttonVariants } from "./ui/button";

interface DashboardHeaderProps {
  heading: string;
  backTo?: string;
  backToPrev?: boolean; // 前のページに戻る。backToが指定されていればそちらを優先する。
  backToLogin?: boolean; // 前のページに戻る、でサインアウトする場合
  backToNode?: React.ReactNode; // 前のページに戻る際の確認ダイアログ
  badge?: string; // headingの横に表示するコンポーネント
  subLabel?: React.ReactNode; // headingの横に表示するサブテキスト
  noRefresh?: boolean; // リフレッシュボタンを表示しない
  children?: React.ReactNode;
}

export function DashboardHeader({
  heading,
  backTo,
  backToNode,
  backToPrev,
  backToLogin,
  badge,
  subLabel,
  noRefresh,
  children,
}: DashboardHeaderProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const { execute: signOut, isExecuting: isSignOuting } = useSignOut();

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex-1">
        <div className="grid gap-1">
          <div className="flex items-center gap-4">
            {/* サインアウトが指定されていたら、サインアウトしてログイン画面に戻る */}
            {backToNode ? (
              backToNode
            ) : backToLogin ? (
              <Button
                size="icon"
                variant="outline"
                disabled={isSignOuting}
                onClick={async (e) => {
                  e.preventDefault();
                  signOut();
                }}
              >
                <ArrowLeft className="size-4" />
              </Button>
            ) : backTo ? (
              <div>
                <Link
                  className={cn(
                    buttonVariants({ variant: "outline", size: "icon" }),
                  )}
                  href={backTo}
                  prefetch={false}
                >
                  <ArrowLeft className="size-4" />
                </Link>
              </div>
            ) : backToPrev ? (
              <Button
                size="icon"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  router.back();
                }}
              >
                <ArrowLeft className="size-4" />
              </Button>
            ) : null}

            <h1 className="flex-1 break-all font-bold text-2xl tracking-wide sm:w-fit sm:flex-none">
              {heading}
            </h1>
            {badge && (
              <Badge className="h-5" variant="outline">
                {badge}
              </Badge>
            )}
            {subLabel}
          </div>
        </div>
        {children}
      </div>
      {noRefresh ? null : (
        <Button
          disabled={isPending}
          size="icon"
          variant="outline"
          onClick={() => {
            startTransition(() => {
              router.refresh();
            });
          }}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <RefreshCcw className="size-4" />
          )}
        </Button>
      )}
    </div>
  );
}
