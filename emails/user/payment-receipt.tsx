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
 * 決済完了のお知らせメール
 */
export default function PaymentReceiptEmail({
  date,
  price,
  storeName,
  payerName,
  detailsUrl,
}: {
  date: Date;
  price: number;
  storeName: string;
  payerName: string;
  detailsUrl: string;
}) {
  return (
    <Html lang="ja">
      <EmailHead title={`【${siteConfig.name}】ご利用のお知らせ`} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 10px 0" }}>
            {siteConfig.name} ご利用のお知らせ
          </Heading>

          {/* テキスト */}
          <Text style={{ ...baseText, margin: "30px 0 10px 0" }}>
            {payerName}様
            <br />
            <br />
            {siteConfig.name}をご利用いただき、ありがとうございます。 <br />
            以下の内容で、お支払いが完了しました。
            <br />
            <br />
            ご利用日時：{dateFormat(date, "yyyy年M月d日 HH時mm分ss秒")}
            <br />
            ご利用金額：{price.toLocaleString()}円
            <br />
            ご利用店舗：{storeName}
            <br />
            <br />
            詳細は以下URLよりご確認いただけます。
            <br />
            <Link
              style={{ textDecoration: "underline", color: "#000" }}
              href={detailsUrl}
            >
              {detailsUrl}
            </Link>
          </Text>
          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
