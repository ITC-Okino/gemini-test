import { getOAuthApplication } from "@/app/(user)/_service/oauth/check-oauth-application";
import { siteConfig } from "@/app/_config/site-config";
import { getClientNameByClientId } from "@/app/_service/oidc/get-client-name-by-client-id";
import { TypographyH3 } from "@/core/components/ui/typography";
import { getAuth } from "@/core/lib/auth/provider";
import { redirect } from "next/navigation";
import { ConsentButtons } from "./_components/consent-buttons";

type Props = {
  searchParams: Promise<{
    client_id?: string;
    client_name?: string;
    scope?: string;
  }>;
};

/**
 * [概要]
 * OAuth 同意画面。
 *
 * ミニアプリがユーザーの情報にアクセスする際の同意を取得します。
 */
export default async function ConsentPage(props: Props) {
  const searchParams = await props.searchParams;
  const { client_id, client_name, scope } = searchParams;

  // クライアントIDが必要
  if (!client_id) {
    redirect("/error/oauth");
  }

  // OAuthアプリケーションが無効化されていないかチェック
  const oauthApp = await getOAuthApplication(client_id);
  if (!oauthApp || oauthApp.disabled) {
    redirect("/error/oauth");
  }

  // ユーザー認証チェック
  const auth = await getAuth();
  if (!auth?.user) {
    redirect("/login");
  }

  // クライアント名の解決（client_name が無い場合は DB から取得）
  const resolvedClientName =
    client_name ??
    (client_id ? await getClientNameByClientId(client_id) : undefined);

  // スコープをパース
  const scopes = (scope?.split(" ") || []).filter(Boolean);
  const hasScopes = scopes.length > 0;

  // スコープの日本語表示マッピング
  const scopeInfo: Record<string, { label: string; description: string }> = {
    openid: {
      label: "基本情報",
      description: "あなたのユーザーIDでログインします",
    },
    profile: {
      label: "プロフィール情報",
      description:
        "氏名、プロフィール画像などの基本的なプロフィール情報を取得します",
    },
    email: {
      label: "メールアドレス",
      description: "メールアドレスを取得します",
    },
  };

  return (
    <div className="no-scrollbar flex w-screen flex-1 flex-col justify-center overflow-y-auto px-5 py-10">
      <div className="flex w-full flex-col items-center justify-center space-y-10">
        {/* ロゴ */}
        <img
          alt={siteConfig.name}
          src="/images/logo.svg"
          height="40"
          className="h-10"
        />
        <div className="flex w-full max-w-lg flex-col items-center gap-6 rounded-2xl border bg-white p-6">
          {/* タイトル */}
          <div className="flex w-full flex-col items-center gap-2">
            <TypographyH3>アプリケーションのアクセス許可</TypographyH3>
            <p className="text-center text-muted-foreground text-sm">
              <span className="font-semibold text-foreground">
                {resolvedClientName || client_id}
              </span>
              {hasScopes
                ? " が以下の権限を要求しています"
                : " がアクセスを要求しています"}
            </p>
          </div>

          {/* スコープ一覧 */}
          {hasScopes && (
            <div className="w-full rounded-lg border bg-muted/30 p-4">
              <ul className="space-y-2">
                {scopes.map((scope) => {
                  const info = scopeInfo[scope];
                  return (
                    <li key={scope} className="flex items-start">
                      <span className="mr-2 text-primary">•</span>
                      <div className="flex-1">
                        <div className="font-medium text-sm">
                          {info?.label || scope}
                        </div>
                        {info?.description && (
                          <div className="mt-0.5 text-muted-foreground text-xs">
                            {info.description}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* 説明文 */}
          <p className="w-full text-center text-muted-foreground text-xs">
            許可すると、このアプリケーションは上記の情報にアクセスできるようになります。
          </p>

          {/* ボタン */}
          <div className="w-full">
            <ConsentButtons />
          </div>
        </div>
      </div>
    </div>
  );
}
