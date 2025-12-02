import { Body, Container, Heading, Html, Text } from "@react-email/components";

import { siteConfig } from "@/app/_config/site-config";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * 退会完了のお知らせ
 */
export default function DeleteAccountEmail({
  name,
  deletedAt,
}: {
  name: string; // 退会アカウントのメールアドレス
  deletedAt: string; // 退会予定日
}) {
  return (
    <Html lang="ja">
      <EmailHead title={`【${siteConfig.name}】退会手続き完了のお知らせ`} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 10px 0" }}>
            退会手続きが完了しました
          </Heading>
          {/* 名前 */}
          <Text style={{ ...baseText, margin: "30px 0 0 0" }}>{name} 様</Text>
          {/* テキスト */}
          <Text style={{ ...baseText, margin: "30px 0 0 0" }}>
            退会のお手続きが完了しました。
            <br />
            {deletedAt}まではこれまで通りご利用いただけます。
            <br />
            これまで{siteConfig.name}
            をご利用いただき、ありがとうございました。
            <br />
            またのご利用をお待ちしております。
            <br />
          </Text>
          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
