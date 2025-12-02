import { siteConfig } from "@/app/_config/site-config";
import type { MagicLinkInvitationType } from "@/core/lib/auth/plugins/magic-link-client";
import { Body, Container, Heading, Html, Text } from "@react-email/components";
import { AuthContents } from "./_components/auth-contents";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * 招待メール
 */
export default function UserInvitationEmail({
  type,
  inviteesName,
  authUrl,
  authExpiresAt,
}: {
  type: MagicLinkInvitationType;
  inviteesName: string | null | undefined;
  authUrl: string;
  authExpiresAt: Date;
}) {
  const title =
    type === "invitation:merchant-store"
      ? `【${siteConfig.name}】対象店舗に登録されました`
      : `【${siteConfig.name}】ダッシュボードに招待されました`;

  return (
    <Html lang="ja">
      <EmailHead title={title} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 30px 0" }}>
            {title}
          </Heading>

          {/* 本文 */}
          <Text style={{ ...baseText, margin: "30px 0 20px 0" }}>
            {type === "invitation:merchant-store" ? (
              <>
                {siteConfig.name}の対象店舗として登録されました。
                <br />
                支払いやチャージ操作に使用するダッシュボードにログインできます。
              </>
            ) : inviteesName ? (
              <>
                {inviteesName}さんがあなたを{siteConfig.name}
                のダッシュボードに招待しました。
                <br />
              </>
            ) : null}
            以下のURLにアクセスして、ログインを完了してください。
          </Text>
          <Text style={{ ...baseText, margin: "20px 0 20px 0" }}>
            次回以降、メールアドレスの認証でログインが可能です。
          </Text>

          {/* ログインリンク */}
          <AuthContents authUrl={authUrl} authExpiresAt={authExpiresAt} />

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
