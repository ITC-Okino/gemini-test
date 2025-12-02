import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import Link from "next/link";
import MiniAppList from "./_components/mini-app-list";
import { listMiniApps } from "./_service/list-mini-apps";

/**
 * [概要]
 * ミニアプリの一覧を表示するページ。
 */
export default async function Page() {
  const user = await checkCurrentUser();

  // アクセス権限チェック（スーパーユーザーのみ）
  checkUserAccess("super", {
    user,
  });

  // ミニアプリ一覧を取得する
  const miniApps = await listMiniApps();

  return (
    <DashboardShell>
      <DashboardHeader heading={"ミニアプリ管理"} />
      <div className="flex items-center justify-end">
        {/* 新規登録 */}
        <Link
          className={buttonVariants({})}
          href={"./mini-app/new"}
          prefetch={false}
        >
          新規登録
        </Link>
      </div>

      {/** 一覧表示 */}
      <MiniAppList result={miniApps} />
    </DashboardShell>
  );
}
