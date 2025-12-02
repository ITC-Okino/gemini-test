import AuthErrorShell from "@/app/(error)/error/_components/auth-error-shell";

interface OAuthErrorPageProps {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{
    error?: string;
    error_description?: string;
  }>;
}

/**
 * OAuth 認証でエラーが発生した場合のエラーページ。
 * 汎用的な認証エラーページを使用する。
 */
export default async function OAuthErrorPage(props: OAuthErrorPageProps) {
  const searchParams = await props.searchParams;
  const error = searchParams?.error;
  const errorDescription = searchParams?.error_description;

  return <AuthErrorShell error={error} errorDescription={errorDescription} />;
}
