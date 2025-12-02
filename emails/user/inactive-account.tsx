import { Body, Container, Heading, Html, Text } from "@react-email/components";

import { siteConfig } from "@/app/_config/site-config";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * アカウント停止のお知らせ
 */
export default function InactiveAccountEmail({
  email,
}: {
  email: string; // アカウント所有者のメールアドレス
}) {
  return (
    <Html lang="ja">
      <EmailHead title={`【${siteConfig.name}】アカウントが停止されました`} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 10px 0" }}>
            アカウントが停止されました
          </Heading>
          <Text style={{ ...baseText, margin: "30px 0 0 0" }}>
            {siteConfig.name}
            をご利用いただき、ありがとうございます。
            <br />
            ご利用中のアカウントが停止されました。
          </Text>
          {/* メールアドレス */}
          <Text
            style={{ ...baseText, fontWeight: "600", margin: "30px 0 0 0" }}
          >
            停止されたアカウントのメールアドレス
          </Text>
          <Text style={{ ...baseText, margin: "0" }}>{email}</Text>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
