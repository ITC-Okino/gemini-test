import {
  Body,
  Container,
  Heading,
  Html,
  Link,
  Text,
} from "@react-email/components";

import { siteConfig } from "@/app/_config/site-config";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * カード在庫の残りが少なくなったことを通知するメール
 */
export default function ProviderCardStockAlertedEmail({
  cardStockUrl,
}: {
  cardStockUrl: string;
}) {
  return (
    <Html lang="ja">
      <EmailHead
        title={`【${siteConfig.name}】カード在庫の残りが少なくなりました`}
      />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 10px 0" }}>
            カード在庫の残りが少なくなりました
          </Heading>
          {/* テキスト */}
          <Text style={{ ...baseText, margin: "30px 0 10px 0" }}>
            {siteConfig.name}
            で利用するカード在庫の残りが少なくなりました。
            <br />
            ダッシュボードにアクセスして、在庫を追加してください。
            <br />
          </Text>

          {/* カード在庫ダッシュボードリンク */}
          <Link
            href={cardStockUrl}
            style={{ textDecoration: "underline", color: "#000" }}
          >
            {cardStockUrl}
          </Link>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
