import { RegistrationHeader } from "@/app/(user)/_components/registration-header";
import Subheader from "@/app/(user)/_components/subheader";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { dateFormat } from "@/core/lib/date";
import { cn } from "@/core/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

/**
 * [概要]
 * 利用者がサービスを退会したときに表示する処理完了ページ
 *
 * [詳細]
 * - UserAccountのcancelScheduledDateが設定されている場合は退会対象
 * - cancelScheduledDateが設定されている場合は、その日時まではサービスを利用できる
 * - cancelScheduledDateが設定されていない場合は404
 *
 * [補足]
 * -
 */
export default async function CancelCompletionPage() {
  const user = await checkCurrentUser();

  // ここに来る時にはUserAccountのcancelScheduledDateが設定されているはずなので、
  // 逆に設定されていない場合には404表示にする
  const userAccount = user.userAccount;
  if (!userAccount?.cancelScheduledDate) {
    notFound();
  }

  const cancelScheduledDate = dateFormat(
    new Date(`${userAccount.cancelScheduledDate}T23:59:00`),
    "yyyy年M月d日 HH:mm",
  );

  return (
    <DashboardShell className="gap-4">
      {/* ヘッダー */}
      <Subheader title="退会のお手続き" cancelButton="/home" />

      {/** ヘッダー２ */}
      <RegistrationHeader title="退会が完了しました" hiddenLogo />

      {/** 本文の表示 */}
      <div className="flex flex-col gap-6 px-6">
        <div>
          <p className="flex flex-row items-center justify-between leading-7">
            退会のお手続きが完了しました。
            <br />
            {cancelScheduledDate}まではこれまで通りご利用いただけます。
            <br />
            ご利用ありがとうございました。
          </p>
        </div>

        <div className="mt-6">
          <Link
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "w-full",
            )}
            href="/home"
            prefetch={false}
          >
            ホームへ戻る
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
