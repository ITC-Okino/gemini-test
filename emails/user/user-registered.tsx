import { Body, Container, Heading, Html, Text } from "@react-email/components";

import { siteConfig } from "@/app/_config/site-config";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * 新規会員登録完了のお知らせ
 */
export default function UserRegisteredEmail({
  userName,
}: {
  userName: string;
}) {
  return (
    <Html lang="ja">
      <EmailHead title={`【${siteConfig.name}】会員登録完了のお知らせ`} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 10px 0" }}>
            会員登録完了のお知らせ
          </Heading>
          {/* テキスト */}
          <Text style={{ ...baseText, margin: "30px 0 10px 0" }}>
            {userName} 様
          </Text>
          <Text style={{ ...baseText, margin: "30px 0 10px 0" }}>
            {siteConfig.name}をご利用いただき、ありがとうございます。
            <br />
            新規会員登録のお手続きが完了しました。
            <br />
          </Text>
          <Text style={{ ...baseText }}>
            {siteConfig.name}では、{siteConfig.provider.name}
            でご利用いただける決済サービスやポイントサービスをご利用いただけます。
            <br />
            {siteConfig.provider.name}
            の情報も配信しておりますので、ぜひご活用ください。
          </Text>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
