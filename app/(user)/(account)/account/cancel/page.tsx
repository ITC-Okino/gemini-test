import { RegistrationHeader } from "@/app/(user)/_components/registration-header";
import Subheader from "@/app/(user)/_components/subheader";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { notFound, redirect } from "next/navigation";
import { isRecentlySignedIn } from "../../../_service/account/is-recently-signed-in";
import CancelMembershipForm from "../_components/cancel-membership-form";

/**
 * [概要]
 * 利用者がサービスを退会するときに表示するページ
 *
 * [詳細]
 * - 退会は30日後に実行される
 * - 退会は取り消しできない
 * - チェックボックスへのチェックを同意とみなして、退会処理を実行する
 * - 削除実行時に利用者へメールを送信する
 *
 * ログインしてから30分以上経過している場合には、
 * 再ログイン画面に遷移する
 * そのとき、ログイン後にこの画面に戻ってくるようにする
 *
 * [補足]
 * -
 */
export default async function CancelMembershipPage() {
  const user = await checkUserWithAccount();

  // すでに退会手続きが完了している場合には404表示にする
  const userAccount = user.userAccount;
  if (userAccount.cancelScheduledDate) {
    return notFound();
  }

  // ログイン時間のチェック
  const isOK = await isRecentlySignedIn();
  if (!isOK) {
    const searchParams = new URLSearchParams();
    searchParams.append("callbackUrl", "/account/cancel");
    return redirect(`/account/relogin?${searchParams.toString()}`);
  }

  return (
    <DashboardShell className="gap-4">
      {/* ヘッダー */}
      <Subheader title="退会のお手続き" backButton />

      {/** ヘッダー２ */}
      <RegistrationHeader title="退会のお手続き" hiddenLogo />

      {/** 本文 */}
      <div className="flex flex-col gap-9 px-6">
        <div>
          <h3 className="mb-2 text-sm">退会するメールアドレス</h3>
          <p className="font-semibold">{user.email}</p>
        </div>

        <div>
          {/* 退会に関する説明 */}
          <p className="text-base">
            退会手続きは、{siteConfig.provider.name}
            が提供する本サービスの利用を停止するお手続きです。
            <br />
            お客さまの情報は、退会手続きから30日後にすべて削除されます。
          </p>
        </div>

        <div className="space-y-8">
          {/* 退会に関する確認事項 */}
          <div className="space-y-4">
            <h3 className="font-bold text-base">退会に関する確認事項</h3>
            <ul className="list-disc space-y-4 pl-6">
              <li>退会は取り消しができません。</li>
              <li>
                退会後は下記のアクションが行えなくなります
                <ul className="mt-2 list-disc space-y-2 pl-6">
                  <li>{siteConfig.name}の残高チャージとポイント取得</li>
                  <li>アカウント情報・パーソナル情報の編集</li>
                </ul>
              </li>
              <li>
                手続きから30日間は下記のご利用が可能です。30日間を経過するとご利用いただけなくなりますのでご注意ください。
                <ul className="mt-2 list-disc space-y-2 pl-6">
                  <li>現在ログイン中のメールアドレスを使用してのログイン</li>
                  <li>{siteConfig.name}の残高内決済</li>
                  <li>{siteConfig.name}のポイント交換</li>
                </ul>
              </li>
            </ul>
          </div>
        </div>

        {/* 退会条件確認のチェックと処理実行ボタン */}
        <CancelMembershipForm />
      </div>
    </DashboardShell>
  );
}
