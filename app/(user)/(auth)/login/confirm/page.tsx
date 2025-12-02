import LoginConfirm from "@/core/components/auth/login-confirm";
import { notFound } from "next/navigation";

/**
 * ログイン確認ページ
 *
 * NOTE: このページはログインの仕様上 callbackUrl しか受け取ることができない
 */
export default async function LoginConfirmPage(props: {
  searchParams: Promise<{
    auth?: string;
    email?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const auth = searchParams.auth;
  const email = searchParams.email;
  if (!auth || !email) return notFound();

  return (
    <LoginConfirm
      title="以下のアカウントでログインします"
      email={email}
      loginPath="/login"
      loginUrl={auth}
    />
  );
}
