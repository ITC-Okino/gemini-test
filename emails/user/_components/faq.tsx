import { Link } from "@react-email/components";

import { siteConfig } from "@/app/_config/site-config";
import { subText } from "../_config/styles";

export default function Faq() {
  return (
    <Link
      href={siteConfig.provider.faq}
      style={{
        ...subText,
        color: "#000",
        textDecoration: "underline",
      }}
    >
      よくある質問Q&A
    </Link>
  );
}
