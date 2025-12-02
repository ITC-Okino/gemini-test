import { opGiftConfig } from "@/app/_config/op-gift/config";
import { siteConfig } from "@/app/_config/site-config";
import { dateFormat } from "@/core/lib/date";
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
 * OPギフト交換手続き完了通知メール（ユーザー向け）
 */
export default function UserPaidOPGiftEmail({
  payerName,
  rewardName,
  price,
  paymentOrderId,
  expiresAt,
  expirationLabel,
}: {
  payerName: string;
  rewardName: string;
  price: number;
  paymentOrderId: string;
  expiresAt: Date;
  expirationLabel: string;
}) {
  // 交換ページURL（paymentOrderIdを含む）
  const exchangeUrl = `${process.env.NEXT_PUBLIC_APP_URL}/payment/op-gift/${paymentOrderId}`;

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
          <Text style={{ ...baseText, margin: "0 0 0 0" }}>
            発行元：{opGiftConfig.issuer}
          </Text>
          <Text style={{ ...baseText, margin: "0 0 0 0" }}>数量：1</Text>
          <Text style={{ ...baseText, margin: "0 0 30px 0" }}>
            ご利用ポイント数：{price}ポイント
          </Text>

          {/* 交換ページURLへの案内 */}
          <Text style={{ ...baseText, margin: "30px 0 10px 0" }}>
            OPギフトコードの登録方法
            <br />
            下記URLより小田急ONEにログイン後、小田急ポイントをお受け取りください。
            <br />
            （OPギフトコード登録画面に遷移し、小田急ポイントが付与されます）
          </Text>
          <Link
            href={exchangeUrl}
            style={{ textDecoration: "underline", color: "#000" }}
          >
            {exchangeUrl}
          </Link>

          {/* 有効期限 */}
          <Text style={{ ...baseText, margin: "10px 0 0 0" }}>
            有効期限：{dateFormat(expiresAt, "yyyy年M月d日 HH時mm分")}まで（
            {expirationLabel}）
          </Text>
          <Text style={{ ...baseText, margin: "0 0 30px 0" }}>
            ※ 有効期限内にご登録いただかないと無効となりますのでご注意ください
          </Text>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
