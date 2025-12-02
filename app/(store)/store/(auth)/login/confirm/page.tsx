import LoginConfirm from "@/core/components/auth/login-confirm";
import { notFound } from "next/navigation";

/**
 * ログイン確認ページ
 */
export default async function LoginConfirmPage(props: {
  searchParams: Promise<{
    auth?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const auth = searchParams.auth;
  if (!auth) {
    return notFound();
  }
  const url = new URL(auth);
  const search = url.searchParams;
  const email = search.get("email");
  if (!email) {
    return notFound();
  }

  return (
    <div className="flex flex-1 flex-col justify-center px-5">
      <LoginConfirm
        title="以下のアカウントでログインします"
        email={email}
        loginPath="/store/login"
        loginUrl={auth}
      />
    </div>
  );
}
