import LinkExpiredErrorShell from "../_components/link-expired-error-shell";

/**
 * ログイン関連が失敗した際に表示されるエラーページ（リンクの有効期限が過ぎている場合のページを流用）
 */
export default function LoginErrorPage() {
  return <LinkExpiredErrorShell />;
}
