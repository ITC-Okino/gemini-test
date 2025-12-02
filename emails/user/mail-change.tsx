import { siteConfig } from "@/app/_config/site-config";
import { Body, Container, Heading, Html, Text } from "@react-email/components";
import { AuthContents } from "./_components/auth-contents";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * メールアドレス変更通知
 */
export default function MailChangeEmail({
  name,
  newEmail,
  authUrl,
  authExpiresAt,
}: {
  name: string; // ユーザー名
  newEmail: string; // 変更先のメールアドレス
  authUrl: string;
  authExpiresAt: Date;
}) {
  return (
    <Html lang="ja">
      <EmailHead title={`【${siteConfig.name}】メールアドレスの変更について`} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 30px 0" }}>
            メールアドレスの変更を完了してください
          </Heading>

          {/* 名前 */}
          <Text style={{ ...baseText, margin: "30px 0 30px 0" }}>
            {name} 様
          </Text>

          {/* 本文 */}
          <Text style={{ ...baseText, margin: "30px 0 20px 0" }}>
            {siteConfig.name}をご利用いただき、ありがとうございます。
            <br />
            ご登録のメールアドレスを
            <span style={{ fontWeight: "bold", margin: "0 4px" }}>
              {newEmail}
            </span>
            に変更する申請を受け付けました。
          </Text>
          <Text style={{ ...baseText, margin: "20px 0 20px 0" }}>
            メールアドレスの変更を完了するためには、以下のURLにアクセスしてください。
          </Text>

          {/* 認証リンク */}
          <AuthContents authUrl={authUrl} authExpiresAt={authExpiresAt} />

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
