import { siteConfig } from "@/app/_config/site-config";
import {
  Body,
  Button,
  Container,
  Heading,
  Html,
  Link,
  Text,
} from "@react-email/components";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseButton, baseText, headingText } from "./_config/styles";

/**
 * ポイント交換商品の申請通知メール（提供者向け）
 */
export default function UserAppliedPointRewardToProviderEmail({
  detailsUrl,
  merchantName,
  pointRewardName,
}: {
  // 自治体アプリ | ポイント交換商品詳細ページのURL
  detailsUrl: string;
  // 加盟店名
  merchantName: string;
  // 商品名
  pointRewardName: string;
}) {
  return (
    <Html lang="ja">
      <EmailHead
        title={`【${siteConfig.name}】ポイント交換商品の登録申請がありました`}
      />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 10px 0" }}>
            ポイント交換商品の登録申請がありました
          </Heading>

          {/* メインテキスト */}
          <Text style={{ ...baseText, margin: "30px 0 30px 0" }}>
            {merchantName}よりポイント交換商品の登録申請がありました。
            <br />
            申請内容を確認の上、承認手続きを行なってください。
          </Text>

          <Text style={{ ...baseText, margin: "30px 0 30px 0" }}>
            商品名：{pointRewardName}
          </Text>

          {/* 詳細確認ボタン */}
          <Button
            href={detailsUrl}
            style={{ ...baseButton, backgroundColor: "#000" }}
          >
            詳細を確認
          </Button>

          {/* 認証リンク（ボタンが機能しない場合用のURL） */}
          <Text
            style={{
              ...baseText,
              margin: "30px 0 10px 0",
            }}
          >
            上記のボタンで操作ができない場合は、以下のURLをコピーし、ブラウザにペーストしてアクセスしてください。
          </Text>
          <Link
            href={detailsUrl}
            style={{
              color: "#000",
              fontWeight: "bold",
            }}
          >
            {detailsUrl}
          </Link>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
