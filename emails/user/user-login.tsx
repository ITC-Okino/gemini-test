import { siteConfig } from "@/app/_config/site-config";
import type { MagicLinkLoginType } from "@/core/lib/auth/plugins/magic-link-client";
import { Body, Container, Heading, Html, Text } from "@react-email/components";
import { AuthContents } from "./_components/auth-contents";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * ログイン認証メール
 */
export default function UserLoginEmail({
  type,
  authUrl,
  authExpiresAt,
}: {
  type: MagicLinkLoginType;
  authUrl: string;
  authExpiresAt: Date;
}) {
  return (
    <Html lang="ja">
      <EmailHead title={`【${siteConfig.name}】ログインのお手続きについて`} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 30px 0" }}>
            ログインを完了してください
          </Heading>

          {/* メインテキスト */}
          <Text style={{ ...baseText, margin: "30px 0 20px 0" }}>
            {type === "login:user" ? (
              <>{siteConfig.name}をご利用いただき、ありがとうございます。</>
            ) : (
              <>{siteConfig.name}のダッシュボードにログインします。</>
            )}
            <br />
            以下のボタンをクリックすると、メールアドレスを認証してログインが完了します。
            {type === "login:user" ? (
              <>
                <br />
                はじめてログインされる方は、続けて会員情報のご登録をお願いします。
              </>
            ) : null}
          </Text>

          {/** 認証関連のコンテンツ */}
          <AuthContents authUrl={authUrl} authExpiresAt={authExpiresAt} />

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
