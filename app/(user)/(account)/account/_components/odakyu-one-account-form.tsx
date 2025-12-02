import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import { buttonVariants } from "@/core/components/ui/button";
import { genericOAuthOdakyuOneProviderId } from "@/core/lib/auth/plugins/generic-oauth-client";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { cn } from "@/core/lib/utils";
import Link from "next/link";
import { isOdakyuOneConnected } from "../../../../_service/oidc/odakyu-one/is-odakyu-one-connected";

/**
 * [概要]
 * 小田急ONE設定ボタン
 */
export default async function OdakyuOneAccountForm() {
  const user = await checkCurrentUser();
  const connected = await isOdakyuOneConnected({ user });
  return (
    <div className="w-full p-1">
      <DisplayWithLabel
        action={
          <Link
            className={cn(buttonVariants({ size: "sm" }), "w-fit")}
            href={"/account/oidc/odakyu-one"}
            prefetch={false}
          >
            変更
          </Link>
        }
        label="小田急ONE ID"
        name={genericOAuthOdakyuOneProviderId}
      >
        <div className="flex w-full flex-row items-center justify-between">
          <span>{connected ? "連携済" : "未連携"}</span>
        </div>
      </DisplayWithLabel>
    </div>
  );
}
