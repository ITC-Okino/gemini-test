import { DashboardShell } from "@/core/components/shell";
import { Alert, AlertTitle } from "@/core/components/ui/alert";
import { buttonVariants } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";
import { isOdakyuOneAuthEnabled } from "@/core/lib/utils/process";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import Subheader from "../../_components/subheader";
import { getUserAccount } from "../../_service/account/get-user-account";
import { isUserCancelScheduled } from "../../_service/account/is-user-cancel-scheduled";
import MailAddressChangeForm from "./_components/mail-address-change-form";
import OdakyuOneAccountForm from "./_components/odakyu-one-account-form";
import UserAccountForm from "./_components/user-account-form";

/**
 * [概要]
 * 利用者のアカウント情報表示ページ
 */
export default async function UserAccountViewPage() {
  const [userAccount, isCancelScheduled] = await Promise.all([
    // ユーザーアカウント情報の取得
    getUserAccount(),

    // 退会予定かどうか
    isUserCancelScheduled(),
  ]);

  return (
    <DashboardShell className="gap-4">
      {/** ヘッダー */}
      <Subheader title="アカウント情報" backButton="/settings" />

      <div className="flex flex-col gap-6 px-4">
        {/* 退会手続き予定アラート */}
        {isCancelScheduled && (
          <Alert className="flex p-4" variant="fill-destructive">
            <AlertCircle className="size-6" />
            <AlertTitle className="mb-0 ml-2 leading-6">
              退会済みのため編集できません
            </AlertTitle>
          </Alert>
        )}

        {/* メールアドレス変更 */}
        <MailAddressChangeForm
          email={userAccount.email}
          readOnly={isCancelScheduled}
        />

        {/* 小田急ONE ID */}
        {isOdakyuOneAuthEnabled && <OdakyuOneAccountForm />}

        {/* ユーザーアカウントの編集 */}
        <UserAccountForm
          mode={isCancelScheduled ? "display" : "edit"}
          data={userAccount}
          readOnly={isCancelScheduled}
        />

        {/* 退会するボタン */}
        {!isCancelScheduled && (
          <Link
            className={cn(
              buttonVariants({
                variant: "secondary",
                className: "my-2",
              }),
            )}
            href="./account/cancel"
          >
            退会する
          </Link>
        )}
      </div>
    </DashboardShell>
  );
}
