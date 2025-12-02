import { siteConfig } from "@/app/_config/site-config";
import { buttonVariants } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";
import { SettingsIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

/**
 * [概要]
 * ヘッダー部分の表示
 *
 * [詳細]
 * - 自治体ロゴ
 * - 設定ボタン
 *
 * [補足]
 * -
 */
export default function Header() {
  return (
    <div className="flex h-[46px] items-center justify-between bg-background px-4 py-3">
      {/* ロゴ */}
      <div className="text-2xl">
        <Image
          alt={siteConfig.name}
          src="/images/logo.svg"
          height={24}
          width={57}
          className="h-6 w-auto"
        />
      </div>

      {/* 設定ボタン */}
      <Link
        href="/settings"
        prefetch={false}
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
      >
        <SettingsIcon className="size-5" />
      </Link>
    </div>
  );
}
