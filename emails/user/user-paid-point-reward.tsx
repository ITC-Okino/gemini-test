import { siteConfig } from "@/app/_config/site-config";
import {
  Body,
  Container,
  Heading,
  Html,
  Link,
  Text,
} from "@react-email/components";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseText, headingText } from "./_config/styles";

/**
 * ポイント交換商品申し込み完了通知メール（ユーザー向け）
 */
export default function UserPaidPointRewardEmail({
  payerName,
  rewardName,
  count,
  price,
  historyUrl,
}: {
  payerName: string;
  rewardName: string;
  count?: number;
  price: number;
  historyUrl: string;
}) {
  return (
    <Html lang="ja">
      <EmailHead
        title={`【${siteConfig.name}】ポイント交換手続き完了のお知らせ`}
      />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 30px 0" }}>
            ポイント交換手続き完了のお知らせ
          </Heading>

          {/* メインテキスト */}
          <Text style={{ ...baseText, margin: "30px 0 30px 0" }}>
            {payerName} 様
          </Text>

          <Text style={{ ...baseText, margin: "30px 0 30px 0" }}>
            {siteConfig.name}をご利用いただき、ありがとうございます。
            <br />
            以下の内容でポイント交換のお手続きが完了しました。
          </Text>

          {/* 交換内容 */}
          <Text style={{ ...baseText, margin: "30px 0 0 0" }}>
            交換商品：{rewardName}
          </Text>
          {count && (
            <Text style={{ ...baseText, margin: "0 0 0 0" }}>
              数量：{count}
            </Text>
          )}
          <Text style={{ ...baseText, margin: "0 0 30px 0" }}>
            ご利用ポイント数：{price}ポイント
          </Text>

          {/* 履歴確認リンク */}
          <Text style={{ ...baseText, margin: "30px 0 10px 0" }}>
            交換履歴は以下URLよりご確認いただけます。
          </Text>
          <Link
            href={historyUrl}
            style={{ textDecoration: "underline", color: "#000" }}
          >
            {historyUrl}
          </Link>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
