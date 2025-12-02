import { Hr, Link, Section, Text } from "@react-email/components";

import { siteConfig } from "@/app/_config/site-config";
import { subText } from "../_config/styles";

export default function Footer() {
  return (
    <Section>
      <Hr style={{ marginTop: "60px" }} />
      <Text
        style={{
          ...subText,
          margin: "30px 0 20px 0",
        }}
      >
        このメールアドレスは送信専用です。ご返信いただきましても、返答できませんのでご了承ください。
        <br />
        本メールにお心あたりがない場合は、お手数ですがこのままメールを破棄いただきますようお願いいたします。
      </Text>

      {/* コピーライト */}
      <Hr style={{ marginTop: "30px" }} />
      <Text
        style={{
          margin: "30px 0 20px 0",
          ...subText,
          color: "#000",
        }}
      >
        {siteConfig.name}
        <br />
        <Link
          style={{ color: "#000", textDecoration: "underline" }}
          href={siteConfig.url}
        >
          {siteConfig.url}
        </Link>
      </Text>
    </Section>
  );
}
