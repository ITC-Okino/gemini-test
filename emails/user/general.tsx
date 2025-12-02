import {
  Body,
  Container,
  Heading,
  Html,
  Link,
  Text,
} from "@react-email/components";
import type * as React from "react";

import { siteConfig } from "@/app/_config/site-config";
import Footer from "./_components/footer";
import EmailHead from "./_components/head";
import { baseLink, baseText, headingText } from "./_config/styles";

/**
 *
 * 汎用フォーマット
 *
 * [補足]
 * ロゴ画像は、ダッシュボード側のサイトURLを指しているので注意
 *
 * @param param0
 * @returns
 */
export default function GeneralEmail({
  title = "タイトル",
  description = "説明",
  linkTitle = "リンクのタイトル",
  url = "https://example.com",
}: {
  title: string;
  description: string | React.ReactNode;
  linkTitle?: string;
  url?: string;
}) {
  return (
    <Html lang="ja">
      <EmailHead title={`【${siteConfig.name}】${title}`} />
      <Body>
        <Container>
          {/* タイトル */}
          <Heading style={{ ...headingText, margin: "60px 0 0 0" }}>
            {title}
          </Heading>
          {/* description */}
          <Text style={{ ...baseText, margin: "30px 0 0 0" }}>
            {description}
          </Text>
          {/* linkTitle */}
          <Text style={{ ...baseText, margin: "30px 0 10px 0" }}>
            {linkTitle}
          </Text>
          <Link href={url} style={baseLink}>
            {url}
          </Link>
          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}
