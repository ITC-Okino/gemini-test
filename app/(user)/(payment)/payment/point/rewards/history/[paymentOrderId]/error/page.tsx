import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";
import { ExternalLink, Ticket } from "lucide-react";
import Link from "next/link";

/**
 * [概要]
 * ポイント交換履歴（すべてタブ）ページ
 */
export default async function Page() {
  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch gap-2 bg-background">
      <Subheader title="交換履歴" backButton className="relative z-10" />

      <div className="flex flex-col items-center justify-center gap-6 p-6">
        <div className="flex flex-col items-center gap-3">
          <Ticket className="size-16" />{" "}
          <h2 className="text-center font-bold text-lg">
            このクーポンは
            <br />
            現在ご利用いただけません
          </h2>
        </div>

        <p>
          クーポンを発行した店舗が無効になっているため、このクーポンは使用できません。
        </p>

        <div className="flex w-full flex-col items-center gap-3 rounded-xl bg-muted p-6">
          <p>
            ご不明な点はこちらから
            <br />
            お問い合わせください
          </p>
          <Link
            href={
              siteConfig.provider.contactUrl ??
              `mailto:${siteConfig.provider.contactEmail}`
            }
            className="flex items-center gap-2 font-semibold"
          >
            お問い合わせはこちら
            {siteConfig.provider.contactUrl ? (
              <ExternalLink className="mb-1 size-4" />
            ) : null}
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-2 px-3 pt-1">
        <Link
          href="/payment/point/rewards/history"
          className={cn(buttonVariants({ size: "lg" }))}
          prefetch={false}
        >
          一覧へ戻る
        </Link>
      </div>
    </DashboardShell>
  );
}
