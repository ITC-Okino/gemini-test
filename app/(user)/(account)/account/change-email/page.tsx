import Subheader from "@/app/(user)/_components/subheader";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { DashboardShell } from "@/core/components/shell";
import { redirect } from "next/navigation";
import { isRecentlySignedIn } from "../../../_service/account/is-recently-signed-in";
import { ChangeEmailForm } from "./_components/change-email-form";

/**
 * [概要]
 * メールアドレスの変更を行う
 *
 * ログインしてから30分以上経過している場合には、
 * 再ログイン画面に遷移する
 * そのとき、ログイン後にこの画面に戻ってくるようにする
 */
export default async function ChangeEmailPage() {
  // 認証済みユーザーかどうかを確認する
  const user = await checkUserWithAccount();

  // ログイン時間のチェック
  const isRecentlySignedInResult = await isRecentlySignedIn();
  if (!isRecentlySignedInResult) {
    const searchParams = new URLSearchParams();
    searchParams.append("callbackUrl", "/account/change-email");
    return redirect(`/account/relogin?${searchParams.toString()}`);
  }

  return (
    <DashboardShell className="gap-4">
      {/* ヘッダー */}
      <Subheader title="メールアドレスを変更" backButton="/account" />

      <div className="flex flex-col gap-6 px-6">
        {/* メールアドレス変更 */}
        <ChangeEmailForm required currentEmail={user.email} />
      </div>
    </DashboardShell>
  );
}
