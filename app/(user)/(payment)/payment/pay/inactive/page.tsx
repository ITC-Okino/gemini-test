import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";

/**
 * [概要]
 * 支払いが無効化された場合に表示されるページ。
 */
export default async function Page() {
  return (
    <div className="flex flex-grow flex-col items-center bg-background">
      <Subheader title="支払い" backButton className="w-full" />

      <div className="flex flex-grow flex-col items-center justify-center gap-2 p-5">
        <p className="p-6">
          一定時間操作が確認できなかったため、支払い処理を中止しました。
          <br />
          お支払いを続ける場合は、再度やり直してください。
        </p>

        <Link
          href="/home"
          className={buttonVariants({
            className: "mb-3 w-full",
            size: "lg",
          })}
          prefetch={false}
        >
          {siteConfig.name}トップへ
        </Link>
      </div>
    </div>
  );
}
