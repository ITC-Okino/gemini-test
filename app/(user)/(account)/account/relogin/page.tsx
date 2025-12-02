import Subheader from "@/app/(user)/_components/subheader";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { DashboardShell } from "@/core/components/shell";
import { UnexpectedError } from "@/core/lib/exceptions";
import ReloginActionButton from "./_components/relogin-action-button";

type Props = {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
};

/**
 * [概要]
 * アカウント関連処理直前の再ログインを促す画面
 *
 * [詳細]
 * -
 *
 * [補足]
 * メールアドレスの変更、退会の画面を表示する前に挟まれることがある
 */
export default async function ReloginPage(props: Props) {
  const searchParams = await props.searchParams;
  const user = await checkUserWithAccount();
  if (!user.email) {
    throw new UnexpectedError("email is not valid");
  }

  return (
    <DashboardShell className="gap-4">
      {/* ヘッダー */}
      <Subheader title="再ログイン" backButton />

      <div className="flex flex-col gap-6 px-6">
        <p>
          セキュリティ保護のため、操作を続行するには認証メールから再ログインしてください。
        </p>

        <ReloginActionButton
          callbackUrl={searchParams.callbackUrl}
          email={user.email}
        />
      </div>
    </DashboardShell>
  );
}
