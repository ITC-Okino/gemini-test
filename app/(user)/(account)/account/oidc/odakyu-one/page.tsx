import Subheader from "@/app/(user)/_components/subheader";
import { isOdakyuOneConnected } from "@/app/_service/oidc/odakyu-one/is-odakyu-one-connected";
import ErrorAlert from "@/core/components/error-alert";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import AddOdakyuOneAccountButton from "./_components/add-odakyu-one-account-button";
import RemoveOdakyuOneAccountButton from "./_components/remove-odakyu-one-account-button";

/**
 * 小田急ONE ID 認証ページ
 * 未連携の場合はアカウント連携ボタンを表示
 * 連携済みの場合はアカウント連携解除ボタンを表示
 */
export default async function OdakyuOneAuthPage(props: {
  searchParams: Promise<{
    error?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const error = searchParams.error;
  const user = await checkCurrentUser();
  const connected = await isOdakyuOneConnected({ user });

  return (
    <DashboardShell className="gap-4">
      {/** ヘッダー */}
      <Subheader title="小田急ONE ID" backButton="/account" />

      <div className="flex flex-col gap-6 px-4">
        {connected ? (
          <div className="flex flex-col gap-10">
            <div>小田急ONE ID： 連携済</div>
            <p>
              ID連携を解除すると⼩⽥急ONE（オーネ）IDでログインできなくなります。
            </p>
            {/* 連携解除ボタン */}
            <RemoveOdakyuOneAccountButton />
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            <div>{"小田急ONE ID： 未連携"}</div>
            <p>
              ID連携を⾏うことで⼩⽥急ONE（オーネ）IDでログインできるようになります。
            </p>
            {/* エラーがある場合はエラーを表示 */}
            {error ? (
              <ErrorAlert
                title={"連携が完了できませんでした"}
                description={
                  <p>
                    小田急ONE
                    IDの本登録が未完了の場合は本登録後に再度連携を行ってください。
                    <br />
                    小田急ONE
                    IDが他のアカウントで利用されている場合は、そちらの連携を解除してください。
                  </p>
                }
              />
            ) : null}
            {/* 連携ボタン */}
            <AddOdakyuOneAccountButton />
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
