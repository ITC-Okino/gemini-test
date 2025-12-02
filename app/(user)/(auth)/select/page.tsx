import { getCurrentUser } from "@/core/lib/auth/user/current";
import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{
    callbackUrl?: string;
    from?: string;
  }>;
};

/**
 * ログイン後にユーザーに応じて遷移するページを選択する
 */
export default async function SelectPage(props: Props) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();

  // 未ログインならログイン画面に遷移
  if (!user) {
    redirect("/login");
  }

  // callbackUrl が指定されている場合はそのURLに遷移
  if (searchParams.callbackUrl) {
    redirect(searchParams.callbackUrl);
  }

  // ユーザーアカウントの存在チェック
  // NOTE: パーソナライゼーションは必須ではないのでチェックしない
  if (!user.userAccount) {
    const params = new URLSearchParams(searchParams).toString();
    redirect(`/account/register${params ? `?${params}` : ""}`);
  }

  // ログインしているユーザーの場合は from かホーム画面に遷移
  redirect(searchParams.from || "/home");
}
