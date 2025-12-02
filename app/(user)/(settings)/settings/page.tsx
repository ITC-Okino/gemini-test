import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";
import {
  BookOpenText,
  CreditCard,
  FileText,
  HelpCircle,
  Lock,
  User,
  UserPlus,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import LinkList from "../../_components/link-list";
import Subheader from "../../_components/subheader";
import { getUserWithAccount } from "../../_service/provider/get-user-with-account";
import LogoutButton from "./_components/logout";

/**
 * [概要]
 * 設定ページ
 */
export default async function Page() {
  const user = await getUserWithAccount();
  const hasLoggedIn = !!user?.userAccount;
  const canLogout = !!user;

  return (
    <DashboardShell>
      {/* ヘッダー */}
      <Subheader title="設定" cancelButton="/home" />

      {/* 設定一覧ページ */}
      <div className="flex flex-col gap-8 px-3">
        <div className="flex flex-col gap-9">
          {hasLoggedIn ? null : (
            <div className="flex flex-col items-center gap-6 rounded-xl border border-border bg-background p-6">
              <p className="text-center font-medium">
                すべての機能をご利用いただくには
                <br />
                ログインが必要です。
              </p>
              <Link
                href={`/login?${new URLSearchParams({ from: "/settings" }).toString()}`}
                className={cn(buttonVariants({ size: "lg" }), "w-full")}
                prefetch={false}
              >
                ログイン・新規会員登録
              </Link>
            </div>
          )}

          <div className="flex flex-col gap-6">
            {/* 基本設定 */}
            {hasLoggedIn ? (
              <LinkList
                title="基本設定"
                links={[
                  {
                    icon: User,
                    label: "アカウント情報",
                    href: "/account",
                    size: "sm",
                  },
                  {
                    icon: UserPlus,
                    label: "パーソナル情報",
                    href: "/account/personalization/view",
                    size: "sm",
                  },
                  {
                    icon: CreditCard,
                    label: "カード番号",
                    href: "/payment/card-info",
                    size: "sm",
                  },
                  siteConfig.operationMode === "point"
                    ? null
                    : {
                        icon: Wallet,
                        label: "ポイント利用設定",
                        href: "/payment/point/setting",
                        size: "sm",
                      },
                ]}
              />
            ) : null}

            {/* サポート情報 */}
            <LinkList
              title="サポート"
              links={[
                {
                  icon: BookOpenText,
                  label: "ご利用ガイド",
                  href: siteConfig.provider.guide,
                  newTab: true,
                  size: "sm",
                },
                {
                  icon: HelpCircle,
                  label: "よくある質問",
                  href: siteConfig.provider.faq,
                  newTab: true,
                  size: "sm",
                },
                {
                  icon: Lock,
                  label: "プライバシーポリシー",
                  href: siteConfig.provider.privacy,
                  newTab: true,
                  size: "sm",
                },
                {
                  icon: FileText,
                  label: "利用規約",
                  href: siteConfig.provider.tos,
                  newTab: true,
                  size: "sm",
                },
              ]}
            />
          </div>
        </div>

        {/* ログアウトボタン */}
        {canLogout ? <LogoutButton /> : null}
      </div>
    </DashboardShell>
  );
}
