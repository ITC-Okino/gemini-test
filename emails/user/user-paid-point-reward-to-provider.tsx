import { siteConfig } from "@/app/_config/site-config";
import {
  Body,
  Button,
  Container,
  Heading,
  Html,
  Text,
} from "@react-email/components";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseButton, baseText, headingText } from "./_config/styles";

/**
 * ポイント交換商品申し込み通知メール（提供者向け）
 */
export default function UserPaidPointRewardToProviderEmail({
  detailsUrl,
}: {
  detailsUrl: string;
}) {
  return (
    <Html lang="ja">
      <EmailHead
        title={`【${siteConfig.name}】ポイント交換商品の申し込みがありました`}
      />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 10px 0" }}>
            ポイント交換商品の申し込みがありました
          </Heading>

          {/* メインテキスト */}
          <Text style={{ ...baseText, margin: "30px 0 30px 0" }}>
            ポイント交換商品の申し込みがありました。
            <br />
            申し込み内容を確認の上、発送手続きを行なってください。
          </Text>

          {/* 詳細確認ボタン */}
          <Button
            href={detailsUrl}
            style={{ ...baseButton, backgroundColor: "#000" }}
          >
            詳細を確認
          </Button>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
